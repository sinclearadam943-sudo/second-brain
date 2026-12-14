import type { DimensionId, Entry } from "./types";

const STORAGE_KEY = "second-brain:entries:v1";

function daysAgo(n: number): number {
  return Date.now() - n * 24 * 60 * 60 * 1000;
}

function seed(): Entry[] {
  return [
    {
      id: "seed-habit-1",
      dimension: "habit",
      title: "每天写三行日记",
      content:
        "睡前用三句话记录当天：一件做成的事、一处卡住的地方、一句给自己的话。坚持的关键不是写得漂亮，而是不断线。",
      tags: ["日常", "复盘"],
      links: ["seed-consciousness-1", "seed-memory-1"],
      createdAt: daysAgo(12),
      updatedAt: daysAgo(1),
    },
    {
      id: "seed-habit-2",
      dimension: "habit",
      title: "晨间 20 分钟阅读",
      content:
        "起床后先读 20 分钟纸质书再看手机。这段安静的输入让我一天的重心更稳。",
      tags: ["晨间", "输入"],
      links: ["seed-knowledge-1"],
      createdAt: daysAgo(9),
      updatedAt: daysAgo(3),
    },
    {
      id: "seed-style-1",
      dimension: "style",
      title: "偏爱克制的表达",
      content:
        "无论是写作还是界面，我更喜欢留白、清晰的层次和准确用词，而不是堆砌装饰。少即是多对我成立。",
      tags: ["审美", "写作"],
      links: ["seed-knowledge-2"],
      createdAt: daysAgo(8),
      updatedAt: daysAgo(2),
    },
    {
      id: "seed-memory-1",
      dimension: "memory",
      title: "那年海边的傍晚",
      content:
        "风很轻，天边是橘紫色。我们沿着堤岸走了很久，聊了很多没头没尾的话。那种松弛感至今记得。",
      tags: ["片段", "珍贵"],
      links: ["seed-consciousness-1"],
      createdAt: daysAgo(30),
      updatedAt: daysAgo(30),
    },
    {
      id: "seed-consciousness-1",
      dimension: "consciousness",
      title: "关于「注意力」的觉察",
      content:
        "我发现焦虑往往来自注意力被太多未完成的事撕扯。把它们写下来，大脑就允许自己放下一部分。",
      tags: ["觉察", "情绪"],
      links: ["seed-habit-1", "seed-knowledge-2"],
      createdAt: daysAgo(6),
      updatedAt: daysAgo(1),
    },
    {
      id: "seed-knowledge-1",
      dimension: "knowledge",
      title: "复利不只属于金钱",
      content:
        "知识、技能、关系都有复利。前期增长缓慢甚至看不见，但越过临界点后回报会加速。关键是选择有长期价值的方向并持续投入。",
      tags: ["思考", "成长"],
      links: ["seed-habit-2"],
      createdAt: daysAgo(7),
      updatedAt: daysAgo(4),
    },
    {
      id: "seed-knowledge-2",
      dimension: "knowledge",
      title: "约束激发创造力",
      content:
        "完全的自由反而让人无从下手。给自己设定边界——固定的字数、时间或格式，常常能更快进入状态。",
      tags: ["思考", "创作"],
      links: ["seed-style-1"],
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
  ];
}

export function loadEntries(): Entry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Entry[];
    }
  } catch {
    // 忽略损坏的数据，回退到示例
  }
  const initial = seed();
  saveEntries(initial);
  return initial;
}

export function saveEntries(entries: Entry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // 存储失败时静默降级
  }
}

export function makeId(): string {
  return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createEntry(
  dimension: DimensionId,
  title: string,
  content: string,
  tags: string[],
  links: string[],
): Entry {
  const now = Date.now();
  return {
    id: makeId(),
    dimension,
    title,
    content,
    tags,
    links,
    createdAt: now,
    updatedAt: now,
  };
}
