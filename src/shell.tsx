const colors = {
  command: ["#7dd3fc", "#075985"],
  flag: ["#c4b5fd", "#5b21b6"],
  string: ["#86efac", "#14532d"],
  variable: ["#fbbf24", "#92400e"],
  operator: ["#94a3b8", "#334155"],
  arg: ["#e2e8f0", "#0b1220"],
  plain: ["#e2e8f0", "#0b1220"],
} as const;

type Kind = keyof typeof colors;

const boundary = new Set([" ", "'", '"', "$", "|", "&", ";", "<", ">", "(", ")", "\\", "="]);

function identStart(char: string | undefined) {
  return char !== undefined && ((char >= "A" && char <= "Z") || (char >= "a" && char <= "z") || char === "_");
}

function identChar(char: string | undefined) {
  return (
    identStart(char) ||
    (char !== undefined && char >= "0" && char <= "9")
  );
}

export function shellTokens(line: string): { text: string; kind: Kind }[] {
  const parts: { text: string; kind: Kind }[] = [];
  let index = 0;
  let expectCommand = true;

  const variableAt = (start: number) => {
    if (line[start + 1] === "{") {
      let end = start + 2;
      while (end < line.length && line[end] !== "}") end += 1;
      if (line[end] === "}") end += 1;
      return end;
    }
    let end = start + 1;
    while (identChar(line[end])) end += 1;
    return end;
  };

  const substitutionEnd = (open: number) => {
    let depth = 1;
    let cursor = open + 1;
    let quote: '"' | "'" | null = null;
    while (cursor < line.length && depth > 0) {
      const char = line[cursor];
      if (quote) {
        if (char === "\\") {
          cursor += 2;
          continue;
        }
        if (char === quote) quote = null;
        else if (quote === '"' && char === "$" && line[cursor + 1] === "(") depth += 1;
        cursor += 1;
        continue;
      }
      if (char === '"' || char === "'") {
        quote = char;
        cursor += 1;
        continue;
      }
      if (char === "$" && line[cursor + 1] === "(") {
        depth += 1;
        cursor += 2;
        continue;
      }
      if (char === "(") depth += 1;
      if (char === ")") {
        depth -= 1;
        if (depth === 0) return cursor;
      }
      cursor += 1;
    }
    return line.length;
  };

  while (index < line.length) {
    const char = line[index];
    if (char === " ") {
      let end = index + 1;
      while (line[end] === " ") end += 1;
      parts.push({ text: line.slice(index, end), kind: "plain" });
      index = end;
      continue;
    }
    if (char === "\\") {
      parts.push({ text: "\\", kind: "operator" });
      index += 1;
      continue;
    }
    if (char === "|" || char === ";" || char === "&") {
      const doubled = line[index + 1] === char;
      parts.push({ text: line.slice(index, index + (doubled ? 2 : 1)), kind: "operator" });
      index += doubled ? 2 : 1;
      expectCommand = char !== "&" || doubled;
      continue;
    }
    if (char === "<" || char === ">") {
      const doubled = line[index + 1] === char;
      parts.push({ text: line.slice(index, index + (doubled ? 2 : 1)), kind: "operator" });
      index += doubled ? 2 : 1;
      expectCommand = false;
      continue;
    }
    if (char === "'") {
      let end = index + 1;
      while (end < line.length && line[end] !== "'") end += 1;
      if (end < line.length) end += 1;
      parts.push({ text: line.slice(index, end), kind: "string" });
      index = end;
      expectCommand = false;
      continue;
    }
    if (char === '"') {
      parts.push({ text: '"', kind: "string" });
      index += 1;
      let buffer = "";
      const flush = () => {
        if (!buffer) return;
        parts.push({ text: buffer, kind: "string" });
        buffer = "";
      };
      while (index < line.length && line[index] !== '"') {
        if (line[index] === "\\") {
          buffer += line.slice(index, index + 2);
          index += 2;
          continue;
        }
        if (line[index] === "$" && line[index + 1] === "(") {
          flush();
          const close = substitutionEnd(index + 1);
          parts.push({ text: "$(", kind: "operator" });
          parts.push(...shellTokens(line.slice(index + 2, close)));
          parts.push({ text: ")", kind: "operator" });
          index = close + 1;
          continue;
        }
        if (line[index] === "$" && (line[index + 1] === "{" || identStart(line[index + 1]))) {
          flush();
          const end = variableAt(index);
          parts.push({ text: line.slice(index, end), kind: "variable" });
          index = end;
          continue;
        }
        buffer += line[index];
        index += 1;
      }
      flush();
      if (line[index] === '"') {
        parts.push({ text: '"', kind: "string" });
        index += 1;
      }
      expectCommand = false;
      continue;
    }
    if (char === "$" && line[index + 1] === "(") {
      const close = substitutionEnd(index + 1);
      parts.push({ text: "$(", kind: "operator" });
      parts.push(...shellTokens(line.slice(index + 2, close)));
      parts.push({ text: ")", kind: "operator" });
      index = close + 1;
      expectCommand = false;
      continue;
    }
    if (char === "$" && (line[index + 1] === "{" || identStart(line[index + 1]))) {
      const end = variableAt(index);
      parts.push({ text: line.slice(index, end), kind: "variable" });
      index = end;
      expectCommand = false;
      continue;
    }
    let end = index;
    while (end < line.length && !boundary.has(line[end])) end += 1;
    if (line[end] === "=" && end > index) {
      parts.push({ text: line.slice(index, end), kind: "variable" });
      parts.push({ text: "=", kind: "operator" });
      index = end + 1;
      expectCommand = false;
      continue;
    }
    const word = line.slice(index, end);
    const flag = word.startsWith("-") && word.length > 1;
    parts.push({ text: word, kind: flag ? "flag" : expectCommand ? "command" : "arg" });
    index = end;
    expectCommand = false;
  }
  return parts;
}

export const ShellPrompt: React.FC<{
  command: string;
  prompt?: boolean;
  highlights?: { text: string; mark: number }[];
}> = ({ command, prompt = true, highlights = [] }) => {
  const ranges = highlights.flatMap((highlight) => {
    if (highlight.mark <= 0) return [];
    const start = command.indexOf(highlight.text);
    if (start < 0) return [];
    return [{ start, end: start + highlight.text.length, mark: highlight.mark }];
  });
  const bits: { text: string; kind: Kind; mark: number }[] = [];
  let cursor = 0;
  for (const part of shellTokens(command)) {
    const start = cursor;
    const end = cursor + part.text.length;
    const cuts = [start, end];
    for (const range of ranges) {
      if (range.start > start && range.start < end) cuts.push(range.start);
      if (range.end > start && range.end < end) cuts.push(range.end);
    }
    cuts.sort((a, b) => a - b);
    for (let cut = 0; cut < cuts.length - 1; cut += 1) {
      const from = cuts[cut];
      const to = cuts[cut + 1];
      if (from === to) continue;
      const range = ranges.find((item) => from >= item.start && to <= item.end);
      bits.push({ text: command.slice(from, to), kind: part.kind, mark: range ? range.mark : 0 });
    }
    cursor = end;
  }

  const children: React.ReactNode[] = [];
  let index = 0;
  while (index < bits.length) {
    const mark = bits[index].mark;
    if (mark <= 0) {
      children.push(
        <span key={index} style={{ color: colors[bits[index].kind][0] }}>
          {bits[index].text}
        </span>,
      );
      index += 1;
      continue;
    }
    const group: React.ReactNode[] = [];
    const tone = mark > 0.5 ? 1 : 0;
    const groupAt = index;
    while (index < bits.length && bits[index].mark === mark) {
      group.push(
        <span key={index} style={{ color: colors[bits[index].kind][tone] }}>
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

  return (
    <div>
      {prompt ? <span style={{ color: "#4ade80" }}>$ </span> : null}
      {children}
    </div>
  );
};
