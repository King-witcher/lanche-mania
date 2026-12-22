import { reputationStars } from "../domain/reputation";

const starsFormat = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 90 -> "4,6" */
export const formatStars = (reputation: number) => starsFormat.format(reputationStars(reputation));
