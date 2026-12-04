// The classic front's anchors: what its title page looks like to the extension (episode grid, buttons, info panel).
// Facts from the `v1.0.0` code, the probe report and the owner's check of 2026-11-27. The boxes are read inside the
// grid only (`v1.0.0` read every `div.dcf-ep`), so a box elsewhere never gets the shown season's stars.
// Nothing else in the extension names these selectors, except the twin home module (home-row-dom-ancien).

import type { DejaVuAnchors } from "./deja-vu-button";
import type { GridAnchors } from "./fiche-grid-dom";
import { CHIP_DECLARATIONS } from "./fiche-hero-chip";
import type { InfoRowShape } from "./fiche-info-rows";
import type { FichePageDom } from "./fiche-page-ports";
import { CHIP_SHEET_META } from "./fiche-styles";
import { createRowPorts } from "./home-row-dom-ancien";
import type { HomeRowDom } from "./home-row-page";
import type { MaListeAnchors } from "./ma-liste-button";
import { ROW_SHEET_ANCIEN } from "./row-styles";

export const GRID: GridAnchors = {
  box: "div.dcf-ep-grid div.dcf-ep",
  code: "span.dcf-ep-code",
  thumb: "div.dcf-ep-thumb",
  title: "p.dcf-ep-title",
  grid: "div.dcf-ep-grid",
  vu: "button.dcf-vu",
  vuOff: "is-off",
  seasonDropdown: "button.dcf-season-dd",
};

export const PANEL = "aside.dcf-aside div.dca-panel";

/** How Naka's own rows are made there, which our two rows copy. */
export const ROW_SHAPE: InfoRowShape = {
  rowClass: "dcf-info-row",
  label: "span",
  value: "span",
  starsRowStyle: "",
};

export const MA_LISTE: MaListeAnchors = {
  button: ".dcpl-split > button.dc-btn-soft",
  active: "is-active",
};

export const DEJA_VU: DejaVuAnchors = {
  off: 'div.dcf-actions > button.dc-btn-soft[title="Marquer comme vu"]',
  on: 'div.dcf-actions > button.dc-btn-soft[title="Retirer des titres vus"]',
};

/**
 * Where the SensCritique chip goes in the title header: at the end of the meta line, which starts with Naka's
 * rating; without that line, right after the title.
 */
export const HERO: FichePageDom["hero"] = {
  spots: [
    { badges: "section.dcf-hero div.dcf-hero-body p.dcf-meta" },
    {
      badges: "section.dcf-hero div.dcf-hero-body",
      rating: "section.dcf-hero div.dcf-hero-body h1.dcf-title",
    },
  ],
  look: {
    declarations: [...CHIP_DECLARATIONS, "margin-left: 8px"],
    sheet: CHIP_SHEET_META,
  },
};

/** The home row: where it goes among Naka's rows, and its sheet. */
export const HOME: HomeRowDom = {
  rowPorts: createRowPorts,
  sheet: ROW_SHEET_ANCIEN,
};
