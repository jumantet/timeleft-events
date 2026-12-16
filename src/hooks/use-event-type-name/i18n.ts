import { defineTranslations } from "@/lib/i18n";

/** The event types' names: the one place they are translated. */
export const eventTypeTranslations = defineTranslations({
  en: {
    dinner: "Dinner",
    drinks: "Drinks",
    run: "Run",
    coffee: "Coffee",
  },
  fr: {
    dinner: "Dîner",
    drinks: "Apéro",
    run: "Course",
    coffee: "Café",
  },
});
