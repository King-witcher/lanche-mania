export type ProgressionErrorCode =
  | "progression.invalid_xp"
  | "progression.not_initialized"
  | "progression.unknown_mission"
  | "progression.mission_not_completed"
  | "progression.mission_already_claimed"
  | "progression.already_stamped_today"
  | "progression.unknown_challenge"
  | "progression.challenge_not_completed"
  | "progression.challenge_already_claimed"
  | "progression.unknown_boost"
  | "progression.boost_locked"
  | "progression.boost_at_max_level"
  | "progression.boost_bought_today";
