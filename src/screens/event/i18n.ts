import { defineTranslations } from "@/lib/i18n";

export const eventScreenTranslations = defineTranslations({
  en: {
    loading: "Loading the event",
    loadError:
      "We couldn't load this event. Check your connection and try again.",
    retry: "Try again",
    notFound: "This event isn't available anymore.",
    backToEvents: "See the events",
  },
  fr: {
    loading: "Chargement de l’événement",
    loadError:
      "Impossible de charger cet événement. Vérifiez votre connexion et réessayez.",
    retry: "Réessayer",
    notFound: "Cet événement n’est plus disponible.",
    backToEvents: "Voir les événements",
  },
});
