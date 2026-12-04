// What the classic front's title page looks like to the episode grid: the anchors it reads. Facts from the
// `v1.0.0` code, the probe report and the owner's check of 2026-11-27. The boxes are read inside the grid only
// (`v1.0.0` read every `div.dcf-ep`), so a box elsewhere on the page never gets the shown season's stars.
// Nothing else in the extension names these selectors.

import type { GridAnchors } from "./fiche-grid-dom";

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
