import type { Metadata } from "next";
import { Fredoka, Nunito, Patrick_Hand } from "next/font/google";
import { GAME_DESCRIPTION, GAME_TAGLINE, GAME_TITLE, OPEN_GRAPH } from "@/shared/config/game";
import "./globals.css";

/** Chunky rounded display font (titles, buttons, numbers) + a readable body font + the handwriting of the letters. */
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });
const patrickHand = Patrick_Hand({ subsets: ["latin"], weight: "400", variable: "--font-patrick-hand" });

export const metadata: Metadata = {
  title: { default: `${GAME_TITLE}: monte a sua lanchonete`, template: `%s · ${GAME_TITLE}` },
  description: GAME_DESCRIPTION,
  applicationName: GAME_TITLE,
  openGraph: { ...OPEN_GRAPH, title: GAME_TITLE, description: GAME_TAGLINE },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fredoka.variable} ${nunito.variable} ${patrickHand.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
