/** The date is a day, not a moment: UTC on both sides keeps it the same everywhere. */
const dayFormat = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });

export const formatDay = (date: string) => dayFormat.format(new Date(`${date}T00:00Z`));
