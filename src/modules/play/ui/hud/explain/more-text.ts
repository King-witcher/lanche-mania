/** 1.7641 -> "+76%": how much more a factor of the café brings, in whole percent like the rules behind it. */
export const moreText = (factor: number) => `+${Math.round((factor - 1) * 100)}%`;
