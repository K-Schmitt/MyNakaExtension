// Which of Naka's two fronts the tab shows. Fact (owner's check of 2026-11-27): the classic
// front sets the cookie nk_ui=classic, the new front has no such cookie, and switching reloads
// the page. Only nk_ui is compared, to the exact value "classic"; the string is not kept.

export type NakaFront = "ancien" | "nouveau";

const COOKIE_NAME = "nk_ui";
const CLASSIC_VALUE = "classic";

function uiCookieValue(part: string): string | null {
  const trimmed = part.trim();
  const separatorIndex = trimmed.indexOf("=");
  if (separatorIndex === -1 || trimmed.slice(0, separatorIndex) !== COOKIE_NAME)
    return null;
  return trimmed.slice(separatorIndex + 1);
}

export function nakaFront(cookie: string): NakaFront {
  for (const part of cookie.split(";")) {
    const value = uiCookieValue(part);
    if (value !== null) return value === CLASSIC_VALUE ? "ancien" : "nouveau";
  }
  return "nouveau";
}
