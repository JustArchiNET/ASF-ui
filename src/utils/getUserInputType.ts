// EUserInputType of ASF
const types = ['None', 'Login', 'Password', 'SteamGuard', 'SteamParentalCode', 'TwoFactorAuthentication'] as const;

export type UserInputType = typeof types[number];
export type RequestedInputType = Exclude<UserInputType, 'None'>;

export default function getUserInputType(id: number): UserInputType | undefined {
  return types[id];
}
