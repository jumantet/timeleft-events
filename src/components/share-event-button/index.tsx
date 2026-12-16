import { Check, Share } from "lucide-react-native";
import { useEffect, useState } from "react";

import { IconButton } from "@/components/icon-button";
import { useDateFormat } from "@/hooks/use-date-format";
import { useEventTypeName } from "@/hooks/use-event-type-name";
import { useTranslate } from "@/lib/i18n";
import type { TimeleftEvent } from "@/types/event";
import {
  formatEventDate,
  formatEventLocation,
  formatEventTime,
} from "@/utils/events/format-event";
import { shareEvent } from "@/utils/events/share-event";

import { shareEventButtonTranslations } from "./i18n";

export type ShareEventButtonProps = {
  event: TimeleftEvent;
};

/**
 * Shares the event with a friend: what, when and where, and the link that opens it in the app.
 * Nothing once the event is over: it isn't one to invite a friend to. Where the link is copied
 * instead (a browser with no share sheet), the icon turns into a check for two seconds.
 */
export function ShareEventButton({ event }: ShareEventButtonProps) {
  const t = useTranslate(shareEventButtonTranslations);
  const typeName = useEventTypeName();
  const dateFormat = useDateFormat();
  const [copied, setCopied] = useState(false);
  // Read once when the button appears, not on every render.
  const [shownAt] = useState(Date.now);
  const isOver = event.status === "past" || event.timestamp < shownAt;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  if (isOver) return null;

  const share = async () => {
    const compose = (url: string) =>
      t("shareMessage", {
        type: typeName(event.type),
        date: formatEventDate(event.timestamp, dateFormat),
        time: formatEventTime(event.timestamp, dateFormat),
        place: formatEventLocation(event.zone),
        url,
      });
    const result = await shareEvent(event.id, compose).catch(() => null);
    if (result === "copied") setCopied(true);
  };

  return (
    <IconButton
      icon={copied ? Check : Share}
      label={copied ? t("linkCopied") : t("share")}
      onPress={share}
    />
  );
}
