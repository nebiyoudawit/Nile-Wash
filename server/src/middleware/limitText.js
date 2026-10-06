// No name, note or address needs to be longer than this
export const MAX_TEXT = 300;

const tooLong = (value) => {
  if (typeof value === "string") return value.length > MAX_TEXT;
  if (Array.isArray(value)) return value.some(tooLong);
  if (value && typeof value === "object") return Object.values(value).some(tooLong);
  return false;
};

// Refuses any request whose body carries a piece of text over MAX_TEXT
// characters, so nobody can fill the database with huge notes or names.
export function limitText(req, res, next) {
  if (tooLong(req.body)) {
    return res
      .status(400)
      .json({ error: `Text is too long. Keep each field under ${MAX_TEXT} characters.` });
  }
  next();
}
