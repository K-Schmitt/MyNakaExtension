// The title page UI's ports in the page: the real document, Naka's info panel, the episode boxes of the grid,
// the season dropdown, the page's change watch, the keepers' and the season wait's timer, the clock and the write
// controls' visibility watch.

import type { EndTimer } from "./end-poll";
import {
  dropdownSeason,
  episodeBoxes,
  type GridAnchors,
} from "./fiche-grid-dom";
import type { ChipLook } from "./fiche-hero-chip";
import type { HeroBadges, HeroRating, HeroSpot } from "./fiche-hero-place";
import type { InfoRowShape } from "./fiche-info-rows";
import { watchPage } from "./fiche-page-watch";
import type { PanelElement } from "./fiche-panel-dom";
import type { FicheUiPorts } from "./fiche-ui";
import { type ObserverWindow, pageSeenWatch } from "./star-visibility-dom";

/** What the front shown says of its title page: the info panel, the shape of its rows, the episode grid. */
export type FichePageDom = {
  panel: string;
  rowShape: InfoRowShape;
  grid: GridAnchors;
  hero: { spots: readonly HeroSpot[]; look: ChipLook };
};

/** The first place whose badges the document has, with those badges. */
function activeSpot(
  doc: Document,
  spots: readonly HeroSpot[],
): { spot: HeroSpot; badges: Element } | null {
  for (const spot of spots) {
    const badges = doc.querySelector(spot.badges);
    if (badges !== null) return { spot, badges };
  }
  return null;
}

function spotRating(doc: Document, spots: readonly HeroSpot[]): Element | null {
  const rating = activeSpot(doc, spots)?.spot.rating;
  return rating === undefined ? null : doc.querySelector(rating);
}

export function fichePagePorts(
  doc: Document,
  timer: EndTimer,
  dom: FichePageDom,
): FicheUiPorts {
  return {
    doc,
    rowShape: dom.rowShape,
    // The real document made our rows and host, so they are real elements: the panel takes them.
    panel: () => doc.querySelector(dom.panel) as unknown as PanelElement | null,
    timer,
    now: () => Date.now(),
    dropdownSeason: () => dropdownSeason(doc, dom.grid),
    chipLook: dom.hero.look,
    badges: () =>
      (activeSpot(doc, dom.hero.spots)?.badges ??
        null) as unknown as HeroBadges | null,
    rating: () =>
      spotRating(doc, dom.hero.spots) as unknown as HeroRating | null,
    boxes: () => episodeBoxes(doc, dom.grid),
    watch: (onChange) => watchPage(doc, onChange),
    // One visibility observer for the page's star rows and write buttons.
    seen: pageSeenWatch(window as unknown as ObserverWindow),
  };
}
