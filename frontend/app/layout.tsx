import type { Metadata } from "next";
import { EffectsProvider } from "@/components/Effects";
import "./globals.css";
import "./poster.css";
import "./trial.css";

export const metadata: Metadata = {
  title: "MASK / LIE · AI 狼人杀",
  description: "真人与多模型 AI 的文字狼人杀对局",
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="zh-CN"><body><EffectsProvider>{children}</EffectsProvider></body></html>;
}
