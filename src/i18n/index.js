// App language. English is the default and is also the key: t("Save")
// returns the Amharic from am.js when Amharic is on, otherwise "Save".
// Switching reloads the page, so every screen and receipt picks it up.
import { am } from "./am";

const STORAGE_KEY = "nilewash.lang";

export const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "am", label: "አማርኛ", short: "አማ" },
];

const DICTIONARIES = { am };

const readLanguage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.some((l) => l.code === saved) ? saved : "en";
  } catch {
    return "en";
  }
};

const current = readLanguage();

document.documentElement.lang = current;

export const getLanguage = () => current;

export const setLanguage = (code) => {
  if (code === current) return;

  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    return;
  }

  window.location.reload();
};

// t("In {n} days", { n: 3 }). Text with no translation is shown as given.
export const t = (text, vars) => {
  if (typeof text !== "string") return text;

  const translated = DICTIONARIES[current]?.[text] || text;

  return vars
    ? translated.replace(/\{(\w+)\}/g, (match, name) => vars[name] ?? match)
    : translated;
};
