import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "第二大脑 · 自我知识中枢",
  description: "围绕习惯、风格、记忆、意识、知识，构建属于你的第二大脑。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
