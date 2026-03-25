export type Lang = "en" | "nl";

export function LanguageToggle({
  lang,
  setLang,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  return (
    <div className="flex items-center gap-1 text-xs font-semibold tracking-wide">
      <button
        onClick={() => setLang("en")}
        className={`px-2.5 py-1 rounded-md transition-all duration-150 ${
          lang === "en"
            ? "bg-kpn-green text-white"
            : "text-gray-400 hover:text-gray-600"
        }`}
      >
        EN
      </button>
      <span className="text-gray-200 select-none">|</span>
      <button
        onClick={() => setLang("nl")}
        className={`px-2.5 py-1 rounded-md transition-all duration-150 ${
          lang === "nl"
            ? "bg-kpn-green text-white"
            : "text-gray-400 hover:text-gray-600"
        }`}
      >
        NL
      </button>
    </div>
  );
}
