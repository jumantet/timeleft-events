import { defineTranslations } from "@/lib/i18n";

export const eventListTranslations = defineTranslations({
  en: {
    thisWeek: "This week",
    earlierThisWeek: "Earlier this week",
    nextWeek: "Next week",
    lastWeek: "Last week",
    weekOf: "Week of %{date}",
    empty: "No events for now. Pull down to refresh.",
    loadingMore: "Loading more events",
  },
  fr: {
    thisWeek: "Cette semaine",
    earlierThisWeek: "Plus tôt cette semaine",
    nextWeek: "La semaine prochaine",
    lastWeek: "La semaine dernière",
    weekOf: "Semaine du %{date}",
    empty: "Aucun événement pour le moment. Tirez vers le bas pour actualiser.",
    loadingMore: "Chargement d’autres événements",
  },
});
