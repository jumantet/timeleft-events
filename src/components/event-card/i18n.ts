import { defineTranslations } from "@/lib/i18n";

export const eventCardTranslations = defineTranslations({
  en: {
    categoryDinner: "Dinner",
    categoryDrinks: "Drinks",
    categoryRun: "Run",
    categoryCoffee: "Coffee",
    statusUpcoming: "Upcoming",
    statusPast: "Past",
    statusCancelled: "Cancelled",
    statusUnknown: "Status unknown",
    spotsLeft: { one: "%{count} spot left", other: "%{count} spots left" },
    full: "Full",
    booked: "%{booked} of %{capacity} booked",
    dateAtTime: "%{date} at %{time}",
    openHint: "Opens the event",
  },
  fr: {
    categoryDinner: "Dîner",
    categoryDrinks: "Apéro",
    categoryRun: "Course",
    categoryCoffee: "Café",
    statusUpcoming: "À venir",
    statusPast: "Passé",
    statusCancelled: "Annulé",
    statusUnknown: "Statut inconnu",
    spotsLeft: {
      one: "%{count} place restante",
      other: "%{count} places restantes",
    },
    full: "Complet",
    booked: "%{booked} sur %{capacity} réservées",
    dateAtTime: "%{date} à %{time}",
    openHint: "Ouvre l'événement",
  },
});
