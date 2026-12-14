import type { Dimension, DimensionId } from "./types";

export const DIMENSIONS: Dimension[] = [
  {
    id: "habit",
    name: "习惯",
    en: "Habits",
    description: "日复一日的行动轨迹，那些塑造你的微小重复。",
    color: "#2f9e7d",
    soft: "#e6f4ee",
    glyph: "H",
    prompt: "今天持续做的一件小事是……",
  },
  {
    id: "style",
    name: "风格",
    en: "Style",
    description: "你的审美、表达与偏好，独属于你的方式。",
    color: "#b0632d",
    soft: "#f8ede2",
    glyph: "S",
    prompt: "我偏爱的一种表达或质感是……",
  },
  {
    id: "memory",
    name: "记忆",
    en: "Memory",
    description: "值得留住的片段、场景与感受。",
    color: "#9b6bb5",
    soft: "#f2eaf7",
    glyph: "M",
    prompt: "不想忘记的一个瞬间是……",
  },
  {
    id: "consciousness",
    name: "意识",
    en: "Consciousness",
    description: "念头、觉察与自我对话的流动。",
    color: "#3f74c0",
    soft: "#e8f0fb",
    glyph: "C",
    prompt: "此刻我注意到自己正在……",
  },
  {
    id: "knowledge",
    name: "知识",
    en: "Knowledge",
    description: "理解、洞见与可以串联的想法。",
    color: "#bf8b1f",
    soft: "#faf2dc",
    glyph: "K",
    prompt: "最近想明白的一个道理是……",
  },
];

export const DIMENSION_MAP: Record<DimensionId, Dimension> = Object.fromEntries(
  DIMENSIONS.map((d) => [d.id, d]),
) as Record<DimensionId, Dimension>;

export function getDimension(id: DimensionId): Dimension {
  return DIMENSION_MAP[id];
}
