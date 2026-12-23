"use client";

import type { ShopSection } from "../../interaction/overlay";
import { cx } from "../../theme";
import type { Section, SectionGroup } from "./sections";

type News = ReadonlySet<ShopSection>;

type ShopMenuProps = { groups: readonly SectionGroup[]; current: SectionGroup; news: News; onOpen: (group: SectionGroup) => void };

/** Groups of the shop, on the side (on top on phones). The chest sells nothing, so it stands apart. */
export function ShopMenu({ groups, current, news, onOpen }: ShopMenuProps) {
  return (
    <div role="tablist" aria-label="Seções da loja" className="grid grid-cols-4 gap-1 sm:flex sm:flex-col sm:gap-0.5">
      {groups.map((group) => (
        <button
          key={group.key}
          type="button"
          role="tab"
          aria-selected={group.key === current.key}
          onClick={() => onOpen(group)}
          className={cx(
            "gm-board-tab relative flex flex-col items-center gap-0.5 p-1 text-xs leading-tight sm:flex-row sm:gap-2 sm:px-2 sm:text-left sm:text-base",
            group.key === "chest" && "sm:mt-3",
          )}
        >
          <span aria-hidden className={cx("gm-icon size-6 sm:size-7", group.icon)} />
          <span>
            {group.label}
            {group.note && <span className="block text-[0.65rem] leading-none sm:text-xs">{group.note}</span>}
          </span>
          {group.sections.some(({ key }) => news.has(key)) && <NewsDot className="max-sm:absolute max-sm:top-1 max-sm:right-3" />}
        </button>
      ))}
    </div>
  );
}

type SectionTabsProps = { group: SectionGroup; current: Section; news: News; onOpen: (section: Section) => void };

/** Sections of a group, side by side; a group with a single one needs no tabs. */
export function SectionTabs({ group, current, news, onOpen }: SectionTabsProps) {
  if (group.sections.length === 1) return null;
  return (
    <div role="tablist" aria-label={group.label} className="my-1.5 flex flex-wrap gap-1">
      {group.sections.map((section) => (
        <button
          key={section.key}
          type="button"
          role="tab"
          aria-selected={section.key === current.key}
          onClick={() => onOpen(section)}
          className="gm-board-tab px-2.5 py-1"
        >
          {section.label}
          {news.has(section.key) && <NewsDot className="ml-1.5" />}
        </button>
      ))}
    </div>
  );
}

function NewsDot({ className }: { className?: string }) {
  return (
    <span className={cx("inline-block size-2.5 shrink-0 rounded-full bg-[#f3a6b8] align-middle", className)}>
      <span className="sr-only">tem novidade</span>
    </span>
  );
}
