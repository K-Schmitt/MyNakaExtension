// What the new front's title page looks like to the episode grid: the anchors it reads. Facts from the probes
// of 2026-11-22 (the rows are `li.nh-ep-row` inside `ol.nh-list` only, so a row elsewhere on the page never gets
// the shown season's stars). Nothing else in the extension names these selectors.

import type { DejaVuAnchors } from "./deja-vu-button";
import type { GridAnchors } from "./fiche-grid-dom";
import type { MaListeAnchors } from "./ma-liste-button";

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

export const MA_LISTE: MaListeAnchors = {
  button: "div.dcpl-split > button.nh-btn:first-child",
  active: "is-on",
};

export const DEJA_VU: DejaVuAnchors = {
  off: 'div.nh-fiche-actions > button.nh-fiche-act[title="Marquer comme vu"]',
  on: 'div.nh-fiche-actions > button.nh-fiche-act[title="Retirer des titres vus"]',
};
