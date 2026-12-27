import { describe, expect, it } from "vitest";
import { setLines } from "./set-lines";

const room = (...keys: string[]) => ({ items: keys.map((furnitureKey) => ({ furnitureKey })) });

describe("setLines", () => {
  it("says what else the set takes, until the room has it all", () => {
    expect(setLines("estante_livros", room())).toEqual([
      { key: "cantinho_da_leitura", text: "Cantinho da leitura, com Luminária de piso: vale mais um enfeite", short: "Combina com Luminária de piso", complete: false },
    ]);
    expect(setLines("estante_livros", room("estante_livros", "luminaria_piso"))).toEqual([
      { key: "cantinho_da_leitura", text: "Cantinho da leitura: vale mais um enfeite", short: "Cantinho da leitura", complete: true },
    ]);
  });

  it("lists every set of a piece, and none for the others", () => {
    expect(setLines("vaso_planta", room()).map(({ key }) => key)).toEqual(["janela_florida", "jardim_de_inverno"]);
    expect(setLines("cadeira_gala", room())).toEqual([]);
  });
});
