// The new front's anchors: what its title page looks like to the extension (episode grid, buttons, info panel).
// Facts from the probes of 2026-11-22 (the rows are `li.nh-ep-row` inside `ol.nh-list` only, so a row elsewhere
// never gets the shown season's stars). Nothing else in the extension names these selectors, except the twin
// home module (home-row-dom).

import type { DejaVuAnchors } from "./deja-vu-button";
import type { GridAnchors } from "./fiche-grid-dom";
import { CHIP_DECLARATIONS } from "./fiche-hero-chip";
import type { InfoRowShape } from "./fiche-info-rows";
import type { FichePageDom } from "./fiche-page-ports";
import { CHIP_SHEET } from "./fiche-styles";
import { createRowPorts } from "./home-row-dom";
import type { HomeRowDom } from "./home-row-page";
import type { MaListeAnchors } from "./ma-liste-button";
import { ROW_SHEET } from "./row-styles";

export const GRID: GridAnchors = {
  box: "ol.nh-list > li.nh-ep-row",
  code: "span.nh-ep-num",
  thumb: "span.nh-ep-thumb",
  title: "span.nh-row-title",
  grid: "ol.nh-list > li.nh-ep-row",
  vu: "button.nh-ep-vu",
  vuOff: "is-off",
  seasonDropdown: 'button.nh-select-trigger[aria-label="Saison"]',
};

export const PANEL = "section.nh-fiche-about dl.nh-fiche-facts";

/** How Naka's own rows are made there, which our two rows copy. */
export const ROW_SHAPE: InfoRowShape = {
  rowClass: "",
  label: "dt",
  value: "dd",
  starsRowStyle: "grid-column: span 2",
};

export const MA_LISTE: MaListeAnchors = {
  button: "div.dcpl-split > button.nh-btn:first-child",
  active: "is-on",
};

export const DEJA_VU: DejaVuAnchors = {
  off: 'div.nh-fiche-actions > button.nh-fiche-act[title="Marquer comme vu"]',
  on: 'div.nh-fiche-actions > button.nh-fiche-act[title="Retirer des titres vus"]',
};

/** Where the SensCritique chip goes in the title header: after Naka's rating badge. */
export const HERO: FichePageDom["hero"] = {
  spots: [
    {
      badges: "header.nh-fiche-hero div.nh-fiche-badges",
      rating: "header.nh-fiche-hero div.nh-fiche-badges > span.nh-rating",
    },
  ],
  look: { declarations: CHIP_DECLARATIONS, sheet: CHIP_SHEET },
};

/** The home row: where it goes among Naka's rows, and its sheet. */
export const HOME: HomeRowDom = { rowPorts: createRowPorts, sheet: ROW_SHEET };
