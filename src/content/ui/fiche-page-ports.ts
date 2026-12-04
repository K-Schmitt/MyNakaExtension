// The title page UI's ports in the page: the real document, Naka's info panel, the episode boxes of the grid,
// the season dropdown, the page's change watch, the keepers' and the season wait's timer, the clock and the write
// controls' visibility watch.

import type { EndTimer } from "./end-poll";
import {
  dropdownSeason,
  episodeBoxes,
  type GridAnchors,
} from "./fiche-grid-dom";
import type { HeroBadges, HeroRating } from "./fiche-hero-place";
import type { InfoRowShape } from "./fiche-info-rows";
import { watchPage } from "./fiche-page-watch";
import type { PanelElement } from "./fiche-panel-dom";
import type { FicheUiPorts } from "./fiche-ui";
import { type ObserverWindow, pageSeenWatch } from "./star-visibility-dom";

const BADGES = "header.nh-fiche-hero div.nh-fiche-badges";

/** What the front shown says of its title page: the info panel, the shape of its rows, the episode grid. */
export type FichePageDom = {
  panel: string;
  rowShape: InfoRowShape;
  grid: GridAnchors;
};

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
    badges: () => doc.querySelector(BADGES) as unknown as HeroBadges | null,
    rating: () =>
      doc.querySelector(
        `${BADGES} > span.nh-rating`,
      ) as unknown as HeroRating | null,
    boxes: () => episodeBoxes(doc, dom.grid),
    watch: (onChange) => watchPage(doc, onChange),
    // One visibility observer for the page's star rows and write buttons.
    seen: pageSeenWatch(window as unknown as ObserverWindow),
  };
}
