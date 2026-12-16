import { defineTranslations } from "@/lib/i18n";

export const shareEventButtonTranslations = defineTranslations({
  en: {
    share: "Share this event",
    linkCopied: "Link copied",
    shareMessage:
      "Hey! I'm joining a Timeleft event, %{type}, %{date} at %{time}, %{place}. A table of strangers, good conversation, maybe new friends. Come with me? Here's the event: %{url}",
  },
  fr: {
    share: "Partager cet événement",
    linkCopied: "Lien copié",
    shareMessage:
      "Hey ! Je participe à un événement Timeleft, %{type}, %{date} à %{time}, %{place}. Des inconnus, de bonnes discussions, peut-être de nouveaux amis. Tu viens avec moi ? L’événement est ici : %{url}",
  },
});
