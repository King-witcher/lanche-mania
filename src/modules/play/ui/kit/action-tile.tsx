import { cx } from "../theme";

/** The same picture for the same action wherever it shows up, or it teaches nothing. */
export const ACTION_ICONS = {
  upgrade: "gm-icon-upgrade",
  swap: "gm-icon-swap",
  discard: "gm-icon-trash",
  edit: "gm-icon-edit",
  move: "gm-icon-move",
  rotate: "gm-icon-rotate",
  store: "gm-icon-chest",
  sell: "gm-icon-coin",
} as const;

export type ActionIconKey = keyof typeof ACTION_ICONS;

/** Before the words of an ordinary button. */
export const ActionIcon = ({ action }: { action: ActionIconKey }) => <span aria-hidden className={cx("gm-icon size-5", ACTION_ICONS[action])} />;

type ActionTileProps = {
  icon: ActionIconKey;
  /** One or two short words: the picture is what is looked for. */
  label: string;
  /** The whole name, when the label is short for it. Starts with the label. */
  name?: string;
  disabled?: boolean;
  onClick: () => void;
};

/** What can be done with a piece, as a picture with its name under it: side by side, one is found without reading them all. */
export function ActionTile({ icon, label, name, disabled, onClick }: ActionTileProps) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={name} className="gm-action pointer-events-auto w-16 whitespace-nowrap">
      <span aria-hidden className={cx("gm-icon size-9", ACTION_ICONS[icon])} />
      <span className="text-xs leading-tight">{label}</span>
    </button>
  );
}
