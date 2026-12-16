import { defineTranslations } from "@/lib/i18n";

export const eventDetailsTranslations = defineTranslations({
  en: {
    spots: "Spots",
    spotsLeft: { one: "%{count} spot left", other: "%{count} spots left" },
    full: "Full",
    over: "This event is over",
    booked: "%{booked} of %{capacity} booked",
    details: "Details",
    when: "When",
    dateAtTime: "%{date} at %{time}",
    where: "Where",
    group: "Group",
    groupSize: { one: "%{count} person", other: "Up to %{count} people" },
  },
  fr: {
    spots: "Places",
    spotsLeft: {
      one: "%{count} place restante",
      other: "%{count} places restantes",
    },
    full: "Complet",
    over: "Cet événement est passé",
    booked: "%{booked} sur %{capacity} réservées",
    details: "Détails",
    when: "Quand",
    dateAtTime: "%{date} à %{time}",
    where: "Où",
    group: "Groupe",
    groupSize: {
      one: "%{count} personne",
      other: "Jusqu’à %{count} personnes",
    },
  },
});
