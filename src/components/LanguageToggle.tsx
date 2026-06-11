import { useTranslation } from "react-i18next";

export default function LanguageToggle() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === "ar";

  return (
    <button
      onClick={() => i18n.changeLanguage(isAr ? "en" : "ar")}
      aria-label={isAr ? "Switch to English" : "التبديل إلى العربية"}
      className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md border border-border hover:bg-accent transition-colors"
    >
      <span className={!isAr ? "text-foreground font-semibold" : "text-muted-foreground"}>
        EN
      </span>
      <span className="text-muted-foreground">|</span>
      <span className={isAr ? "text-foreground font-semibold" : "text-muted-foreground"}>
        عربى
      </span>
    </button>
  );
}
