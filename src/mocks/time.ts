const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const minutesAgo = (n: number) => new Date(Date.now() - n * MINUTE).toISOString();
export const hoursAgo = (n: number) => new Date(Date.now() - n * HOUR).toISOString();
export const daysAgo = (n: number) => new Date(Date.now() - n * DAY).toISOString();
export const daysFromNow = (n: number) => new Date(Date.now() + n * DAY).toISOString();
