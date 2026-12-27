import { levelRewardFor } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { unlocksBetween, type AlreadyHas } from "../../application/level-unlocks";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { PriceTag } from "../kit/currency";
import { ExplainTip } from "../hud/explain/explain-parts";
import { cx } from "../theme";
import { LockBadge } from "../kit/lock-badge";
import { UnlockRow } from "./unlock-row";
import { itemTile, recipeTile, shopTiles } from "./unlock-tiles";
import { xpLeftText } from "./xp-left-text";

type LevelDetailsProps = Pick<GameSnapshot, "progress" | "xpBoost"> & { level: number; has: AlreadyHas };

/** What one level pays and unlocks. One still to be reached shows as locked, with how much XP is missing. */
export function LevelDetails({ level, progress, xpBoost, has }: LevelDetailsProps) {
  const locked = level > progress.level;
  // A level already reached did bring what the player has now; the next one does not bring it again.
  const unlocks = unlocksBetween(level - 1, level, locked ? has : undefined);
  const { recipes, waiterSlots, stoveLevels, xpBoosts, keepsakes, neighborTalk } = unlocks;
  const reward = levelRewardFor(level);

  return (
    <>
      <div className="flex items-center gap-3">
        <span className="relative shrink-0">
          <span
            className={cx(
              "gm-icon gm-icon-level gm-title grid! size-20 place-items-center text-4xl leading-none",
              locked && "opacity-80 grayscale",
            )}
          >
            {level}
          </span>
          {locked && <LockBadge className="absolute -right-1 -bottom-1 size-9" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2">
            <span className="gm-title text-2xl leading-tight">Nível {level}</span>
            <span className={cx("gm-title rounded-full px-2 text-xs leading-5 text-[#3b2414]", locked ? "bg-[#ddd3c4]" : "bg-[#a9dfc6]")}>
              {locked ? "Bloqueado" : level === progress.level ? "Seu nível" : "Conquistado"}
            </span>
          </p>
          {locked && <XpLeft progress={progress} />}
          <p className="mt-1 flex flex-wrap items-center gap-x-3">
            <span>{locked ? "Você vai ganhar" : "Você ganhou"}</span>
            <PriceTag currency="coins" amount={reward.coins} />
            <PriceTag currency="premium" amount={reward.premium} />
          </p>
        </div>
      </div>
      {locked && xpBoost.servingsLeft > 0 && (
        <ExplainTip>
          Boost de XP: o dobro {xpBoost.servingsLeft === 1 ? "na próxima porção vendida" : `nas próximas ${formatCoins(xpBoost.servingsLeft)} porções vendidas`}.
        </ExplainTip>
      )}

      <UnlockRow title="No cardápio" tiles={recipes.map(recipeTile)} locked={locked} />
      <UnlockRow title="Na loja" tiles={shopTiles(unlocks)} locked={locked} />
      <UnlockRow title="Para dar de presente" tiles={keepsakes.map(itemTile)} locked={locked} />
      {waiterSlots > 0 && <OtherUnlock icon="gm-icon-staff" text="Vaga para mais um garçom" locked={locked} />}
      {stoveLevels.map((stoveLevel) => (
        <OtherUnlock
          key={stoveLevel}
          icon="gm-icon-kitchen"
          text={`Fogões podem evoluir para o nível ${stoveLevel}, menos o simples`}
          locked={locked}
        />
      ))}
      {xpBoosts.map(({ key, name }) => (
        <OtherUnlock key={key} icon="gm-icon-xp-boost" text={`${name} de boost de XP à venda na Loja`} locked={locked} />
      ))}
      {neighborTalk && <OtherUnlock icon="gm-icon-letter" text="Escrever cartinhas e falar na lanchonete dos vizinhos" locked={locked} />}
    </>
  );
}

function XpLeft({ progress }: Pick<GameSnapshot, "progress">) {
  const { xp, xpForCurrentLevel, xpForNextLevel } = progress;
  const ratio = (xp - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel);
  return (
    <>
      <span className="gm-bar mt-1">
        <span className="gm-bar-fill" style={{ width: `${ratio * 100}%` }} />
      </span>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{xpLeftText(progress)}</p>
    </>
  );
}

/** What has no picture of its own in the menu or the shop. */
function OtherUnlock({ icon, text, locked }: { icon: string; text: string; locked: boolean }) {
  return (
    <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
      <span aria-hidden className={cx("gm-icon size-7", icon, locked && "opacity-80 grayscale")} />
      {text}
      {locked && <LockBadge className="size-5" />}
    </p>
  );
}
