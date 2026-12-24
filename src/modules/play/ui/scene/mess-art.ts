import type { Mess } from "@/modules/social/client";

const FLOOR = ["/sprites/mess/chao_cafe.png", "/sprites/mess/chao_migalhas.png", "/sprites/mess/chao_suco.png"];
const TABLE = "/sprites/mess/mesa_louca.png";

export const messArtUrls = (): string[] => [...FLOOR, TABLE];

/** The same mess always looks the same. */
export const messArt = ({ on, slot }: Mess): string => (on === "table" ? TABLE : FLOOR[slot % FLOOR.length]);
