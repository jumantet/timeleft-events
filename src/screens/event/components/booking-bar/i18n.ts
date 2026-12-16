import { defineTranslations } from "@/lib/i18n";

export const bookingBarTranslations = defineTranslations({
  en: {
    book: "Book",
    overButton: "Event over",
    joinWaitlist: "Join the waitlist",
    leaveWaitlist: "Leave the waitlist",
    waitlistJoined:
      "You're on the waitlist. We'll let you know if a spot opens.",
    bookingSoon: "Booking opens soon",
    bookingSoonMessage: "You'll be able to book this event from the app.",
  },
  fr: {
    book: "Réserver",
    overButton: "Événement passé",
    joinWaitlist: "Rejoindre la liste d’attente",
    leaveWaitlist: "Quitter la liste d’attente",
    waitlistJoined:
      "Tu es sur la liste d’attente. On te prévient si une place se libère.",
    bookingSoon: "Réservation bientôt disponible",
    bookingSoonMessage:
      "Vous pourrez réserver cet événement depuis l’application.",
  },
});
