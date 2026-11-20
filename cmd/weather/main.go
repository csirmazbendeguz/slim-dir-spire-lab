package main

import (
	"context"
	"crypto"
	"crypto/x509"
	"encoding/pem"
	"fmt"
	"os"
	"path/filepath"

	"github.com/spiffe/go-spiffe/v2/workloadapi"
)

const socket = "unix:///tmp/spire-agent/public/api.sock"

func main() {
	if len(os.Args) == 2 && os.Args[1] == "--fetch-svids" {
		if err := fetchSVID(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		return
	}
	fmt.Println("The weather is sunny.")
}

func fetchSVID() error {
	ctx := context.Background()
	source, err := workloadapi.NewX509Source(ctx, workloadapi.WithClientOptions(
		workloadapi.WithAddr(socket),
	))
	if err != nil {
		return err
	}
	defer source.Close()

	svid, err := source.GetX509SVID()
	if err != nil {
		return err
	}

	dir := filepath.Join("svids", "weather")
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(dir, "svid.0.pem"), encodeCerts(svid.Certificates), 0o644); err != nil {
		return err
	}
	key, err := encodeKey(svid.PrivateKey)
	if err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(dir, "svid.0.key"), key, 0o600)
}

func encodeCerts(certs []*x509.Certificate) []byte {
	var out []byte
	for _, cert := range certs {
		out = append(out, pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: cert.Raw})...)
	}
	return out
}

func encodeKey(key crypto.Signer) ([]byte, error) {
	der, err := x509.MarshalPKCS8PrivateKey(key)
	if err != nil {
		return nil, err
	}
	return pem.EncodeToMemory(&pem.Block{Type: "PRIVATE KEY", Bytes: der}), nil
}
