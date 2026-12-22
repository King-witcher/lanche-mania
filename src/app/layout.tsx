import type { Metadata } from "next";
import { GAME_TAGLINE, GAME_TITLE } from "@/shared/config/game";
import "./globals.css";

export const metadata: Metadata = {
  title: GAME_TITLE,
  description: GAME_TAGLINE,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
