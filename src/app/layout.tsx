import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { GAME_TAGLINE, GAME_TITLE } from "@/shared/config/game";
import "./globals.css";

/** Chunky rounded display font (titles, buttons, numbers) + a readable body font. */
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

export const metadata: Metadata = {
  title: GAME_TITLE,
  description: GAME_TAGLINE,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
