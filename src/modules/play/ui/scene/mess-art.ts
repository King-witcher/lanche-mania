import type { Mess } from "@/modules/social/client";

const FLOOR = ["/sprites/mess/chao_cafe.webp", "/sprites/mess/chao_migalhas.webp", "/sprites/mess/chao_suco.webp"];
const TABLE = "/sprites/mess/mesa_louca.webp";

export const messArtUrls = (): string[] => [...FLOOR, TABLE];

/** The same mess always looks the same. */
export const messArt = ({ on, slot }: Mess): string => (on === "table" ? TABLE : FLOOR[slot % FLOOR.length]);
