/** pt-BR number formats and shared sentences of the game screen's explanations and toasts. */
import type { SeatProblem } from "@/modules/cafe/client";

const decimalFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** 0.5 -> "0,5"; 16.25 -> "16,3" */
export const formatDecimal = (value: number) => decimalFormat.format(value);
/** 168 -> "+168"; -3 -> "−3" (typographic minus) */
export const formatSigned = (value: number) => `${value < 0 ? "−" : "+"}${decimalFormat.format(Math.abs(value))}`;
/** 0.02 -> "2%" */
export const formatPercent = (ratio: number) => `${decimalFormat.format(ratio * 100)}%`;

/** Why a chair is not a seat: the same sentence wherever it is pointed out. */
export const SEAT_PROBLEM_TEXT: Record<SeatProblem, string> = {
  no_table: "Sem mesa ao lado: não conta como lugar",
  not_facing: "Virada para o lado errado: gire a cadeira para a mesa",
  no_access: "Sem passagem: o garçom não chega do balcão até aqui",
};
