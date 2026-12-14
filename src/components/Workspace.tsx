"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, Menu, X, Link2, Trash2, Pencil, ArrowLeft, Sparkles, Check,
} from "lucide-react";
import { DIMENSIONS, getDimension } from "@/lib/dimensions";
import { createEntry, loadEntries, saveEntries } from "@/lib/store";
import type { DimensionId, Entry } from "@/lib/types";
import Markdown from "./Markdown";

type Filter = DimensionId | "all";

function fmtDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

export default function Workspace() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Entry | null>(null);
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setEntries(loadEntries());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveEntries(entries);
  }, [entries, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: entries.length };
    for (const d of DIMENSIONS) c[d.id] = entries.filter((e) => e.dimension === d.id).length;
    return c;
  }, [entries]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .filter((e) => filter === "all" || e.dimension === filter)
      .filter((e) => {
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [entries, filter, query]);

  const activeDim = filter === "all" ? null : getDimension(filter);
  const byId = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries]);

  function openEntry(e: Entry) {
    setSelected(e);
  }

  function save(form: {
    dimension: DimensionId;
    title: string;
    content: string;
    tags: string[];
    links: string[];
  }) {
    if (editing === "new") {
      const now = Date.now();
      const created: Entry = { id: `e-${now}-${Math.random().toString(36).slice(2, 6)}`, ...form, createdAt: now, updatedAt: now };
      setEntries((prev) => [created, ...prev]);
      setToast("已创建条目");
    } else if (editing) {
      setEntries((prev) => prev.map((e) => (e.id === editing.id ? { ...e, ...form, updatedAt: Date.now() } : e)));
      setToast("已保存修改");
    }
    setEditing(null);
  }

  function remove(id: string) {
    setEntries((prev) =>
      prev
        .filter((e) => e.id !== id)
        .map((e) => ({ ...e, links: e.links.filter((l) => l !== id) })),
    );
    setSelected(null);
    setToast("已删除条目");
  }

  return (
    <div className="shell">
      {sidebarOpen && <div className="overlay" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">脑</div>
          <div>
            <div className="brand-name">第二大脑</div>
            <div className="brand-sub">SECOND BRAIN</div>
          </div>
        </div>

        <div className="nav-label">全部条目</div>
        <button
          className={`nav-item ${filter === "all" ? "active" : ""}`}
          onClick={() => { setFilter("all"); setSidebarOpen(false); }}
        >
          <span className="nav-dot" style={{ background: "#2f9e7d" }} />
          <span>我的大脑</span>
          <span className="nav-count">{counts.all}</span>
        </button>

        <div className="nav-label">五个维度</div>
        {DIMENSIONS.map((d) => (
          <button
            key={d.id}
            className={`nav-item ${filter === d.id ? "active" : ""}`}
            onClick={() => { setFilter(d.id); setSidebarOpen(false); }}
          >
            <span className="nav-dot" style={{ background: d.color }} />
            <span>{d.name}</span>
            <span className="nav-count">{counts[d.id]}</span>
          </button>
        ))}

        <div className="sidebar-foot">
          本地优先存储 · 数据仅保存在此浏览器<br />
          围绕五个维度，构建属于你的认知图谱。
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setSidebarOpen(true)} aria-label="打开导航">
            <Menu size={20} />
          </button>
          <div className="search">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、内容、标签……"
            />
            {query && <button className="icon-btn" style={{ width: 22, height: 22 }} onClick={() => setQuery("")}><X size={14} /></button>}
          </div>
          <div className="spacer" />
          <button className="btn-primary" onClick={() => setEditing("new")}>
            <Plus size={17} /> 新建条目
          </button>
        </div>

        <div className="content">
          <div className="content-inner">
            <div className="head-block">
              <div className="eyebrow">{activeDim ? activeDim.en : "Overview"}</div>
              <h1 className="head-title">{activeDim ? `${activeDim.name} · ${activeDim.en}` : "我的第二大脑"}</h1>
              <p className="head-desc">
                {activeDim ? activeDim.description : "把习惯、风格、记忆、意识与知识，收拢到一个属于你的知识中枢。"}
              </p>
            </div>

            {!activeDim && (
              <div className="stat-row">
                {DIMENSIONS.map((d) => (
                  <button key={d.id} className="stat-card" style={{ textAlign: "left" }} onClick={() => setFilter(d.id)}>
                    <div className="stat-num" style={{ color: d.color }}>{counts[d.id]}</div>
                    <div className="stat-name">
                      <span className="nav-dot" style={{ background: d.color }} /> {d.name}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {visible.length === 0 ? (
              <div className="empty">
                <div className="empty-mark"><Sparkles size={38} /></div>
                <div className="empty-title">{query ? "没有匹配的条目" : "这里还空着"}</div>
                <div>{query ? "换个关键词试试" : activeDim ? activeDim.prompt : "点击右上角「新建条目」开始记录"}</div>
              </div>
            ) : (
              <div className="grid">
                {visible.map((e) => {
                  const d = getDimension(e.dimension);
                  return (
                    <div key={e.id} className="card" onClick={() => openEntry(e)}>
                      <div className="card-top">
                        <span className="tag-dim" style={{ background: d.soft, color: d.color }}>
                          <span className="nav-dot" style={{ background: d.color, width: 7, height: 7 }} />
                          {d.name}
                        </span>
                        {e.links.length > 0 && (
                          <span className="link-badge"><Link2 size={12} /> {e.links.length}</span>
                        )}
                      </div>
                      <h3 className="card-title">{e.title}</h3>
                      <p className="card-excerpt">{e.content}</p>
                      <div className="card-foot">
                        {e.tags.slice(0, 3).map((t) => <span key={t} className="chip">#{t}</span>)}
                        <span className="card-date">{fmtDate(e.updatedAt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {selected && (
        <>
          <div className="overlay" onClick={() => setSelected(null)} />
          <div className="drawer">
            <div className="drawer-head">
              <button className="icon-btn" onClick={() => setSelected(null)}><ArrowLeft size={19} /></button>
              <span className="tag-dim" style={{ background: getDimension(selected.dimension).soft, color: getDimension(selected.dimension).color }}>
                {getDimension(selected.dimension).name}
              </span>
              <div className="spacer" />
              <button className="icon-btn" onClick={() => setEditing(selected)} title="编辑"><Pencil size={17} /></button>
              <button className="icon-btn danger" onClick={() => remove(selected.id)} title="删除"><Trash2 size={17} /></button>
            </div>
            <div className="drawer-body">
              <h2 className="drawer-title">{selected.title}</h2>
              <div className="drawer-meta">
                创建于 {fmtDate(selected.createdAt)} · 更新于 {fmtDate(selected.updatedAt)}
              </div>
              {selected.tags.length > 0 && (
                <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 14 }}>
                  {selected.tags.map((t) => <span key={t} className="chip">#{t}</span>)}
                </div>
              )}
              <div className="section-label">内容</div>
              <Markdown text={selected.content} />
              {selected.links.length > 0 && (
                <>
                  <div className="section-label">关联条目 · {selected.links.length}</div>
                  {selected.links.map((id) => {
                    const linked = byId.get(id);
                    if (!linked) return null;
                    const ld = getDimension(linked.dimension);
                    return (
                      <div key={id} className="linked-item" onClick={() => setSelected(linked)}>
                        <span className="nav-dot" style={{ background: ld.color }} />
                        <span>{linked.title}</span>
                        <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--ink-3)" }}>{ld.name}</span>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </>
      )}

      {editing && (
        <Editor
          key={editing === "new" ? "new" : editing.id}
          initial={editing}
          entries={entries}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}

      {toast && <div className="toast"><Check size={14} style={{ verticalAlign: -2, marginRight: 6 }} />{toast}</div>}
    </div>
  );
}

function Editor({
  initial,
  entries,
  onClose,
  onSave,
}: {
  initial: Entry | "new";
  entries: Entry[];
  onClose: () => void;
  onSave: (form: { dimension: DimensionId; title: string; content: string; tags: string[]; links: string[] }) => void;
}) {
  const isNew = initial === "new";
  const [dimension, setDimension] = useState<DimensionId>(isNew ? "habit" : initial.dimension);
  const [title, setTitle] = useState(isNew ? "" : initial.title);
  const [content, setContent] = useState(isNew ? "" : initial.content);
  const [tagText, setTagText] = useState(isNew ? "" : initial.tags.join(", "));
  const [links, setLinks] = useState<string[]>(isNew ? [] : initial.links);
  const dim = getDimension(dimension);

  function submit() {
    if (!title.trim()) return;
    const tags = tagText.split(/[,，]/).map((t) => t.trim().replace(/^#/, "")).filter(Boolean);
    onSave({ dimension, title: title.trim(), content: content.trim(), tags, links });
  }

  const candidates = entries.filter((e) => (isNew || e.id !== initial.id));

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-head">
          <strong style={{ fontSize: 15 }}>{isNew ? "新建条目" : "编辑条目"}</strong>
          <div className="spacer" />
          <button className="icon-btn" onClick={onClose}><X size={19} /></button>
        </div>
        <div className="drawer-body">
          <div className="field">
            <label>归属维度</label>
            <div className="dim-picker">
              {DIMENSIONS.map((d) => (
                <button
                  key={d.id}
                  className={`dim-opt ${dimension === d.id ? "on" : ""}`}
                  style={{ ["--sel-color" as string]: d.color, ["--sel-soft" as string]: d.soft }}
                  onClick={() => setDimension(d.id)}
                >
                  <div className="dim-opt-glyph" style={{ background: d.color }}>{d.glyph}</div>
                  <div className="dim-opt-name">{d.name}</div>
                </button>
              ))}
            </div>
            <div className="hint">{dim.description}</div>
          </div>

          <div className="field">
            <label>标题</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={dim.prompt} autoFocus />
          </div>

          <div className="field">
            <label>内容（支持 **粗体**、- 列表、&gt; 引用 等 Markdown）</label>
            <textarea className="textarea" value={content} onChange={(e) => setContent(e.target.value)} placeholder="写下你的想法……" />
          </div>

          <div className="field">
            <label>标签（用逗号分隔）</label>
            <input className="input" value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="例如：日常, 复盘" />
          </div>

          <div className="field">
            <label>关联条目（可跨维度串联）</label>
            {candidates.length === 0 ? (
              <div className="hint">暂无可关联的条目</div>
            ) : (
              <div className="link-picker">
                {candidates.map((e) => (
                  <button
                    key={e.id}
                    className={`link-chip ${links.includes(e.id) ? "on" : ""}`}
                    onClick={() => setLinks((prev) => prev.includes(e.id) ? prev.filter((x) => x !== e.id) : [...prev, e.id])}
                  >
                    <span style={{ color: getDimension(e.dimension).color, marginRight: 5 }}>●</span>{e.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="editor-foot">
          <button className="btn-ghost" onClick={onClose}>取消</button>
          <button className="btn-primary" onClick={submit} disabled={!title.trim()} style={{ flex: 1, justifyContent: "center" }}>
            保存
          </button>
        </div>
      </div>
    </>
  );
}
