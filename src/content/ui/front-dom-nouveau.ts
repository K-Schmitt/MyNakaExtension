// What the new front's title page looks like to the episode grid: the anchors it reads. Facts from the probes
// of 2026-11-22 (the rows are `li.nh-ep-row` inside `ol.nh-list` only, so a row elsewhere on the page never gets
// the shown season's stars). Nothing else in the extension names these selectors.

import type { GridAnchors } from "./fiche-grid-dom";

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
