// The title page's episode grid in the real document: its boxes for the decorations, the season its dropdown
// names, whether the grid is there, which boxes are on screen. Read only: the only writes are our own hosts,
// put in a box's thumb and after its title. The selectors come in as `GridAnchors`; each front's are in its own
// file (front-dom-nouveau, front-dom-ancien).

import type { FichePorts } from "../fiche-ports";
import { badgeInsertOffset, type ThumbLayout } from "./fiche-badge-place";
import type { EpisodeBox } from "./fiche-episodes";
import { episodeNumber, seasonNumber } from "./fiche-numbers";
import { visibleFirstOrder } from "./fiche-visible-order";

/** What the grid reads of a front's page: selectors, and the class that marks a « Vu » button off. */
export type GridAnchors = {
  box: string;
  code: string;
  thumb: string;
  title: string;
  grid: string;
  vu: string;
  vuOff: string;
  seasonDropdown: string;
};

const layoutOf = (thumb: Element, host: HTMLElement): ThumbLayout => ({
  holdsBadge: host.parentNode === thumb,
  rect: () => thumb.getBoundingClientRect(),
  children: () => [...thumb.children].map((c) => c.getBoundingClientRect()),
});

function placeBadge(box: Element, host: HTMLElement, grid: GridAnchors): void {
  const thumb = box.querySelector(grid.thumb);
  const right = badgeInsertOffset(
    thumb === null ? undefined : layoutOf(thumb, host),
  );
  if (thumb === null || right === undefined) return;
  host.style.setProperty("right", `${right}px`, "important");
  thumb.append(host);
}

function placeStars(box: Element, host: HTMLElement, grid: GridAnchors): void {
  const title = box.querySelector(grid.title);
  if (title !== null && title.nextElementSibling !== host) title.after(host);
}

// The hosts are elements the real document made: real elements, which the binding can place.
function boxOf(box: Element, grid: GridAnchors): EpisodeBox {
  return {
    key: box,
    code: () => box.querySelector(grid.code)?.textContent,
    title: () => box.querySelector(grid.title)?.textContent,
    placeBadge: (host) => placeBadge(box, host as unknown as HTMLElement, grid),
    placeStars: (host) => placeStars(box, host as unknown as HTMLElement, grid),
  };
}

export function episodeBoxes(doc: Document, grid: GridAnchors): EpisodeBox[] {
  return [...doc.querySelectorAll(grid.box)].map((box) => boxOf(box, grid));
}

/** The season Naka's dropdown names: null without a dropdown, undefined when it names none (« Spéciaux »). */
export function dropdownSeason(
  doc: Pick<Document, "querySelector">,
  grid: GridAnchors,
): number | null | undefined {
  const dropdown = doc.querySelector(grid.seasonDropdown);
  return dropdown === null ? null : seasonNumber(dropdown.textContent);
}

/** The slice of an episode row's « Vu » button read and clicked: a real `button` has all of it. */
type VuButton = {
  classList: { contains(name: string): boolean };
  click(): void;
};

function vuButtonOf(
  doc: Pick<Document, "querySelectorAll">,
  episode: number,
  grid: GridAnchors,
): VuButton | null {
  for (const row of doc.querySelectorAll(grid.box)) {
    const code = row.querySelector(grid.code)?.textContent;
    if (episodeNumber(code) === episode)
      return row.querySelector<HTMLElement>(grid.vu);
  }
  return null;
}

/** The row's « Vu » button of this episode: undefined without it, else whether it is lit (no `is-off`). */
export function episodeVuState(
  doc: Pick<Document, "querySelectorAll">,
  episode: number,
  grid: GridAnchors,
): boolean | undefined {
  const button = vuButtonOf(doc, episode, grid);
  return button === null ? undefined : !button.classList.contains(grid.vuOff);
}

/** One click on this episode's « Vu » button when it is off; a lit button or none gets nothing. */
export function clickEpisodeVu(
  doc: Pick<Document, "querySelectorAll">,
  episode: number,
  grid: GridAnchors,
): void {
  const button = vuButtonOf(doc, episode, grid);
  if (button?.classList.contains(grid.vuOff)) button.click();
}

const onScreen = (box: Element, height: number): boolean => {
  const rect = box.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < height;
};

export function gridPorts(
  doc: Document,
  viewportHeight: () => number,
  grid: GridAnchors,
): Pick<FichePorts, "shownSeason" | "hasEpisodeGrid" | "visibleFirst"> {
  return {
    shownSeason: () => dropdownSeason(doc, grid) ?? undefined,
    hasEpisodeGrid: () => doc.querySelector(grid.grid) !== null,
    visibleFirst(numbers) {
      const height = viewportHeight();
      const visible = [...doc.querySelectorAll(grid.box)]
        .filter((box) => onScreen(box, height))
        .map((box) => episodeNumber(box.querySelector(grid.code)?.textContent));
      return visibleFirstOrder(numbers, visible);
    },
  };
}
