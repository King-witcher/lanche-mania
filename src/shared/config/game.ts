/** Single source of truth for the game's displayed identity. */
export const GAME_TITLE = "Lanche Mania";
export const GAME_TAGLINE = "Monte sua lanchonete, cozinhe e encante a clientela.";
/** For search results and the preview of a shared link. */
export const GAME_DESCRIPTION =
  "Monte a sua lanchonete, cozinhe do pão de queijo à feijoada em tempo real, encante a clientela e visite a dos vizinhos. Jogue no navegador.";
/** What every link preview of the game says. A page that has its own `openGraph` repeats it: Next replaces the whole object. */
export const OPEN_GRAPH = { siteName: GAME_TITLE, locale: "pt_BR", type: "website" } as const;
