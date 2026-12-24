import "server-only";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { CSSProperties, ReactNode } from "react";
import sharp from "sharp";
import { findResident, RESIDENTS } from "@/modules/catalog";
import { formatStars } from "@/modules/dining/client";
import type { CafeShowcase } from "../../application/showcase/cafe-showcase";
import { residentShowcase } from "../../application/showcase/resident-showcase";
import { GAME_TAGLINE } from "@/shared/config/game";
import { readArt } from "./art-files";
import { SHARE_PICTURE } from "./share-size";
import { signTitle } from "./sign-title";
import { roomPicture, type PictureFrame } from "./room-picture";

/** The resident whose café stands for the whole game: full of people and colors. */
const POSTER_CAFE = "thiago-farias";
const INK = "#3b2414";
const FRAME: PictureFrame = { ...SHARE_PICTURE, room: { x: 190, y: 14, width: 1000, height: 602 } };
/** What fits in one line of the sign with big letters. */
const SHORT_TITLE = 16;
/** Longer names wrap here, before they cover the tables. */
const SIGN_TEXT_WIDTH = 400;
/** WhatsApp ignores a heavy picture. As a JPEG this one stays far from the limit; as a PNG it would not. */
const JPEG_QUALITY = 84;

/** The picture of a link to somebody's café: the room, whose it is and how it is doing. */
export async function cafeSharePicture(cafe: CafeShowcase): Promise<Buffer> {
  const title = signTitle(cafe.owner);
  const star = await dataUrl("/ui/icon_star.png");
  return compose(
    cafe,
    <Sign>
      <div style={{ fontSize: title.length > SHORT_TITLE ? 40 : 50, lineHeight: 1.1, maxWidth: SIGN_TEXT_WIDTH, wordBreak: "break-word" }}>
        {title}
      </div>
      <div style={{ display: "flex", alignItems: "center", marginTop: 10, fontSize: 32, color: "#8a4a2a" }}>
        Nível {cafe.level}
        <Img src={star} width={36} height={35} style={{ margin: "0 8px 0 24px" }} />
        {formatStars(cafe.reputation)}
      </div>
    </Sign>,
  );
}

/** The picture of the game's own link, with a café to show what it is about. */
export async function gameSharePicture(): Promise<Buffer> {
  const cafe = residentShowcase(findResident(POSTER_CAFE) ?? RESIDENTS[0], new Date(0));
  return compose(
    cafe,
    <Sign>
      <div style={{ fontSize: 34, lineHeight: 1.2, maxWidth: SIGN_TEXT_WIDTH }}>{GAME_TAGLINE}</div>
    </Sign>,
  );
}

async function compose(cafe: CafeShowcase, sign: ReactNode): Promise<Buffer> {
  const [room, logo, font] = await Promise.all([
    roomPicture(cafe, FRAME),
    dataUrl("/ui/logo.png"),
    readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "src/modules/play/ui/picture/fredoka-600.ttf")),
  ]);
  const { width, height } = SHARE_PICTURE;
  const response = new ImageResponse(
    <div style={{ display: "flex", width, height, fontFamily: "Fredoka", color: INK }}>
      <Img src={`data:image/png;base64,${room.toString("base64")}`} width={width} height={height} style={{ position: "absolute" }} />
      <Img src={logo} width={330} height={224} style={{ position: "absolute", left: 28, top: 24 }} />
      {sign}
    </div>,
    { width, height, fonts: [{ name: "Fredoka", data: font, weight: 600 }] },
  );
  return sharp(Buffer.from(await response.arrayBuffer()))
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
    .toBuffer();
}

type ImgProps = { src: string; width: number; height: number; style: CSSProperties };

/** For ImageResponse, which draws plain elements: next/image is for pages. */
function Img(props: ImgProps) {
  // biome-ignore lint/performance/noImgElement: see above
  return <img alt="" {...props} />;
}

/** A paper sign on the lawn, in the corner that the room leaves free. */
function Sign({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 28,
        bottom: 28,
        display: "flex",
        flexDirection: "column",
        padding: "18px 28px 20px",
        background: "#fdf3e0",
        border: `6px solid ${INK}`,
        borderRadius: 28,
        boxShadow: "inset 0 0 0 5px #e59f43",
      }}
    >
      {children}
    </div>
  );
}

const dataUrl = async (url: string): Promise<string> => `data:image/png;base64,${(await readArt(url)).toString("base64")}`;
