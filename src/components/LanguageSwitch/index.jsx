import { Languages } from "lucide-react";
import { LANGUAGES, getLanguage, setLanguage } from "../../i18n";

// English / አማርኛ toggle shown in the page headers
export function LanguageSwitch() {
  const current = getLanguage();

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
    >
      <Languages size={15} className="ml-1.5 text-slate-400 max-md:hidden" />

      {LANGUAGES.map((language) => (
        <button
          key={language.code}
          type="button"
          title={language.label}
          aria-pressed={language.code === current}
          onClick={() => setLanguage(language.code)}
          className={`cursor-pointer rounded-lg border-none px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            language.code === current
              ? "bg-white text-[#1D4771] shadow-[0_1px_3px_rgba(15,23,42,0.12)]"
              : "bg-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          {language.short}
        </button>
      ))}
    </div>
  );
}
