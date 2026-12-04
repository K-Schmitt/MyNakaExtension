// The classic front's anchors: what its title page looks like to the extension (episode grid, buttons, info panel). Facts from the
// `v1.0.0` code, the probe report and the owner's check of 2026-11-27. The boxes are read inside the grid only
// (`v1.0.0` read every `div.dcf-ep`), so a box elsewhere on the page never gets the shown season's stars.
// Nothing else in the extension names these selectors.

import type { DejaVuAnchors } from "./deja-vu-button";
import type { GridAnchors } from "./fiche-grid-dom";
import type { InfoRowShape } from "./fiche-info-rows";
import type { MaListeAnchors } from "./ma-liste-button";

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
