import { defineTranslations } from "@/lib/i18n";

export const eventsScreenTranslations = defineTranslations({
  en: {
    title: "Events",
    loadError:
      "We couldn't load the events. Check your connection and try again.",
    retry: "Try again",
    noMatch: "No events match these filters.",
    noSearchMatch: "No events match your search.",
    clearFilters: "Clear the filters",
  },
  fr: {
    title: "Événements",
    loadError:
      "Impossible de charger les événements. Vérifiez votre connexion et réessayez.",
    retry: "Réessayer",
    noMatch: "Aucun événement ne correspond à ces filtres.",
    noSearchMatch: "Aucun événement ne correspond à votre recherche.",
    clearFilters: "Effacer les filtres",
  },
});
