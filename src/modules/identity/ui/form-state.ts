/** What a login/register action returns to its form (only on failure: success redirects). */
export type AuthFormState = {
  error?: string;
  username?: string;
  displayName?: string;
  inviteCode?: string;
};

export const initialAuthFormState: AuthFormState = {};
