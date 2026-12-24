/** Error codes thrown by the social module (pt-BR texts live in ui/messages.ts). */
export const SocialError = {
  neighborNotFound: "social.neighbor_not_found",
  ownCafe: "social.own_cafe",
  invalidServings: "social.invalid_servings",
  appetiteExhausted: "social.appetite_exhausted",
  appetiteExceeded: "social.appetite_exceeded",
  counterShare: "social.counter_share",
  helpLimit: "social.help_limit",
  nothingToHelp: "social.nothing_to_help",
  messGone: "social.mess_gone",
  ratingLimit: "social.rating_limit",
  noSeat: "social.no_seat",
  notSeated: "social.not_seated",
  tooFar: "social.too_far",
  favoriteLimit: "social.favorite_limit",
} as const;

export type SocialErrorCode = (typeof SocialError)[keyof typeof SocialError];
