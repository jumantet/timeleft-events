import { defineTranslations } from "@/lib/i18n";

export const eventsScreenTranslations = defineTranslations({
  en: {
    title: "Events",
    loading: "Loading events",
    loadError:
      "We couldn't load the events. Check your connection and try again.",
    retry: "Try again",
  },
  fr: {
    title: "Événements",
    loading: "Chargement des événements",
    loadError:
      "Impossible de charger les événements. Vérifiez votre connexion et réessayez.",
    retry: "Réessayer",
  },
});
