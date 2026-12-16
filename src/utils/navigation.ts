import { router } from "expo-router";

/** Back to where the user came from; to the list from a link opened directly. */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

/** An event's own screen, to learn more before booking. */
export function openEvent(id: string): void {
  router.push({ pathname: "/event/[id]", params: { id } });
}
