import { describe, expect, it } from "vitest";
import { signTitle } from "./sign-title";

const owner = { username: "ana", displayName: "Ana", avatarKey: "bia", cafeName: null } as const;

describe("signTitle", () => {
  it("keeps the accents and drops what the sign's letters cannot write", () => {
    expect(signTitle({ ...owner, cafeName: "Pão 🍔 da Vovó ☕️" })).toBe("Pão da Vovó");
    expect(signTitle({ ...owner, cafeName: "Café Ćevapi" })).toBe("Café Cevapi");
  });

  it("falls back to the owner, and then to the username, when nothing is left", () => {
    expect(signTitle({ ...owner, cafeName: "🍔🍔" })).toBe("Lanchonete de Ana");
    expect(signTitle({ ...owner, displayName: "Кафе" })).toBe("Lanchonete de ana");
  });
});
