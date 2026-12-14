import React from "react";

/** 轻量 Markdown 渲染：支持标题、加粗、行内代码、列表、引用、链接，避免引入额外依赖。 */
function inline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodes.push(<code key={key++}>{token.slice(1, -1)}</code>);
    } else {
      const m = /\[([^\]]+)\]\(([^)]+)\)/.exec(token);
      if (m) {
        nodes.push(
          <a key={key++} href={m[2]} target="_blank" rel="noreferrer">
            {m[1]}
          </a>,
        );
      }
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export default function Markdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  let key = 0;

  const flushList = () => {
    if (!list.length) return;
    blocks.push(
      <ul key={key++}>
        {list.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </ul>,
    );
    list = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^[-*]\s+/.test(trimmed)) {
      list.push(trimmed.replace(/^[-*]\s+/, ""));
      continue;
    }
    flushList();
    if (!trimmed) {
      blocks.push(<div key={key++} className="md-gap" />);
    } else if (trimmed.startsWith("### ")) {
      blocks.push(<h3 key={key++}>{inline(trimmed.slice(4))}</h3>);
    } else if (trimmed.startsWith("## ")) {
      blocks.push(<h2 key={key++}>{inline(trimmed.slice(3))}</h2>);
    } else if (trimmed.startsWith("# ")) {
      blocks.push(<h1 key={key++}>{inline(trimmed.slice(2))}</h1>);
    } else if (trimmed.startsWith("> ")) {
      blocks.push(<blockquote key={key++}>{inline(trimmed.slice(2))}</blockquote>);
    } else {
      blocks.push(<p key={key++}>{inline(trimmed)}</p>);
    }
  }
  flushList();
  return <div className="markdown">{blocks}</div>;
}
