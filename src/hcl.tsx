export const hclColors = {
  comment: ["#64748b", "#475569"],
  key: ["#7dd3fc", "#075985"],
  string: ["#86efac", "#14532d"],
  number: ["#fbbf24", "#92400e"],
  bool: ["#c4b5fd", "#5b21b6"],
  punct: ["#94a3b8", "#334155"],
  plain: ["#e2e8f0", "#0b1220"],
} as const;

type Kind = keyof typeof hclColors;

function tokens(line: string): { text: string; kind: Kind }[] {
  if (line.trimStart().startsWith("#")) {
    return [{ text: line, kind: "comment" }];
  }
  const parts: { text: string; kind: Kind }[] = [];
  let index = 0;
  while (index < line.length) {
    const char = line[index];
    if (char === '"') {
      let end = index + 1;
      while (end < line.length) {
        if (line[end] === "\\") {
          end += 2;
          continue;
        }
        if (line[end] === '"') {
          end += 1;
          break;
        }
        end += 1;
      }
      parts.push({ text: line.slice(index, end), kind: "string" });
      index = end;
      continue;
    }
    if ((char === "-" && line[index + 1] >= "0" && line[index + 1] <= "9") || (char >= "0" && char <= "9")) {
      let end = index + 1;
      while (end < line.length && line[end] >= "0" && line[end] <= "9") end += 1;
      parts.push({ text: line.slice(index, end), kind: "number" });
      index = end;
      continue;
    }
    if ("{}[]=".includes(char)) {
      parts.push({ text: char, kind: "punct" });
      index += 1;
      continue;
    }
    if ((char >= "A" && char <= "Z") || (char >= "a" && char <= "z") || char === "_") {
      let end = index + 1;
      while (end < line.length) {
        const next = line[end];
        const word =
          (next >= "A" && next <= "Z") ||
          (next >= "a" && next <= "z") ||
          (next >= "0" && next <= "9") ||
          next === "_";
        if (!word) break;
        end += 1;
      }
      const text = line.slice(index, end);
      if (text === "true" || text === "false") {
        parts.push({ text, kind: "bool" });
      } else {
        let look = end;
        while (line[look] === " ") look += 1;
        const next = line[look];
        const kind = next === "=" || next === "{" || next === '"' ? "key" : "plain";
        parts.push({ text, kind });
      }
      index = end;
      continue;
    }
    let end = index + 1;
    while (line[end] === " ") end += 1;
    parts.push({ text: line.slice(index, end), kind: "plain" });
    index = end;
  }
  return parts;
}

export const HclLine: React.FC<{ text: string; markStart: number; markEnd: number; mark: number }> = ({
  text,
  markStart,
  markEnd,
  mark,
}) => {
  if (!text) return <div> </div>;
  const bits: { text: string; kind: Kind; hot: boolean }[] = [];
  let cursor = 0;
  for (const part of tokens(text)) {
    const start = cursor;
    const end = cursor + part.text.length;
    const cuts = [start, end];
    if (markStart > start && markStart < end) cuts.push(markStart);
    if (markEnd > start && markEnd < end) cuts.push(markEnd);
    cuts.sort((a, b) => a - b);
    for (let cut = 0; cut < cuts.length - 1; cut += 1) {
      const from = cuts[cut];
      const to = cuts[cut + 1];
      if (from === to) continue;
      bits.push({
        text: text.slice(from, to),
        kind: part.kind,
        hot: markEnd > markStart && from >= markStart && to <= markEnd,
      });
    }
    cursor = end;
  }

  const children: React.ReactNode[] = [];
  let index = 0;
  while (index < bits.length) {
    if (!bits[index].hot) {
      children.push(
        <span key={index} style={{ color: hclColors[bits[index].kind][0] }}>
          {bits[index].text}
        </span>,
      );
      index += 1;
      continue;
    }
    const group: React.ReactNode[] = [];
    const tone = mark > 0.5 ? 1 : 0;
    const groupAt = index;
    while (index < bits.length && bits[index].hot) {
      group.push(
        <span key={index} style={{ color: hclColors[bits[index].kind][tone] }}>
          {bits[index].text}
        </span>,
      );
      index += 1;
    }
    children.push(
      <span
        key={`mark-${groupAt}`}
        style={{
          backgroundColor: `rgba(251, 191, 36, ${mark})`,
          borderRadius: 3,
        }}
      >
        {group}
      </span>,
    );
  }
  return <div>{children}</div>;
};
