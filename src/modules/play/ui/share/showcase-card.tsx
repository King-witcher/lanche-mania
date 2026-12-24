import Image from "next/image";
import Link from "next/link";
import { formatStars } from "@/modules/dining/client";
import { cafeTitle } from "../../application/cafe-title";
import type { CafeShowcase } from "../../application/showcase/cafe-showcase";
import { cx, ui } from "../theme";
import { visitHref } from "../visit-href";
import { showcaseHref } from "./showcase-href";

type ShowcaseCardProps = {
  cafe: CafeShowcase;
  /** Whoever is looking can go in; without an account, they are invited to make one. */
  isPlayer: boolean;
};

/** Where a shared link leads: the picture of the café and the way into the game. */
export function ShowcaseCard({ cafe: { owner, level, reputation }, isPlayer }: ShowcaseCardProps) {
  const title = cafeTitle(owner);
  return (
    <article className={cx(ui.panel, "w-full max-w-3xl px-2 pt-2 pb-4 text-center")}>
      {/* The same picture of the link's preview, already in its final size. */}
      <Image
        unoptimized
        preload
        src={`${showcaseHref(owner.username)}/opengraph-image`}
        alt={`O salão: ${title}`}
        width={1200}
        height={630}
        className="h-auto w-full rounded-xl"
      />
      <h1 className="gm-title mt-3 text-2xl wrap-anywhere sm:text-3xl">{title}</h1>
      <p className={cx("font-semibold", ui.muted)}>
        De {owner.displayName} · Nível {level} · Nota {formatStars(reputation)}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {isPlayer ? (
          <Link href={visitHref(owner.username)} className={cx(ui.button, ui.primary, "px-6 py-2 text-lg")}>
            Entrar na lanchonete
          </Link>
        ) : (
          <>
            <Link href="/register" className={cx(ui.button, ui.primary, "px-6 py-2 text-lg")}>
              Montar a minha
            </Link>
            <Link href="/login" className={cx(ui.button, "px-6 py-2 text-lg")}>
              Já tenho conta
            </Link>
          </>
        )}
      </div>
    </article>
  );
}
