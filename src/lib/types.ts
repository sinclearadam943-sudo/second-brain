/** 五个人生维度：习惯、风格、记忆、意识、知识 */
export type DimensionId = "habit" | "style" | "memory" | "consciousness" | "knowledge";

export interface Dimension {
  id: DimensionId;
  name: string;
  en: string;
  description: string;
  color: string;
  soft: string;
  glyph: string;
  prompt: string;
}

export interface Entry {
  id: string;
  dimension: DimensionId;
  title: string;
  content: string;
  tags: string[];
  /** 关联的其他条目 id（跨维度） */
  links: string[];
  createdAt: number;
  updatedAt: number;
}
