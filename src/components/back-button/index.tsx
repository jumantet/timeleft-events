import { ArrowLeft } from "lucide-react-native";

import { IconButton } from "@/components/icon-button";
import { useTranslate } from "@/lib/i18n";
import { goBack } from "@/utils/navigation";

import { backButtonTranslations } from "./i18n";

/** Back to where the user came from; to the list from a link opened directly. */
export function BackButton() {
  const t = useTranslate(backButtonTranslations);
  return <IconButton icon={ArrowLeft} label={t("back")} onPress={goBack} />;
}
