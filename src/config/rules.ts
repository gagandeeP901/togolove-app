// Client rule: minimum age depends on gender.
// The API contract currently has a single min_age (26) in /config.
// The backend developer must update the contract; until then this local
// check is only a convenience for the user. The backend decides.
export const MIN_AGE = { female: 23, male: 26 } as const;
