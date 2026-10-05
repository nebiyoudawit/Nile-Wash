// The shop's day runs on Addis Ababa time (UTC+3, no daylight saving),
// wherever the server itself happens to be.
const OFFSET = "+03:00";
const OFFSET_MS = 3 * 60 * 60 * 1000;

// "2026-10-05" for the shop's calendar day that contains this moment
export const shopDay = (date = new Date()) =>
  new Date(date.getTime() + OFFSET_MS).toISOString().slice(0, 10);

export const isDay = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(new Date(value).getTime());

// The exact moments a shop day starts and the next one starts
export const dayStart = (day) => new Date(`${day}T00:00:00${OFFSET}`);

export const dayEnd = (day) => new Date(dayStart(day).getTime() + 24 * 60 * 60 * 1000);

// The day `count` days after (or before, when negative) the given one
export const addDays = (day, count) =>
  new Date(new Date(day).getTime() + count * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
