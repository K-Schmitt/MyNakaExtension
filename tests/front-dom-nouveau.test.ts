import { describe, expect, it } from "vitest";
import { CHIP_SHEET } from "../src/content/ui/fiche-styles";
import {
  DEJA_VU,
  GRID,
  HERO,
  MA_LISTE,
  PANEL,
  ROW_SHAPE,
} from "../src/content/ui/front-dom-nouveau";

// The literals of the 2.0.0 constants (8b2818c): a typo in the anchors fails here, not in a test built from them.
const ACTION = "div.nh-fiche-actions > button.nh-fiche-act";

describe("the new front's anchors", () => {
  it("keeps the 2.0 selectors", () => {
    expect(GRID).toEqual({
      box: "ol.nh-list > li.nh-ep-row",
      code: "span.nh-ep-num",
      thumb: "span.nh-ep-thumb",
      title: "span.nh-row-title",
      grid: "ol.nh-list > li.nh-ep-row",
      vu: "button.nh-ep-vu",
      vuOff: "is-off",
      seasonDropdown: 'button.nh-select-trigger[aria-label="Saison"]',
    });
    expect(MA_LISTE).toEqual({
      button: "div.dcpl-split > button.nh-btn:first-child",
      active: "is-on",
    });
    expect(DEJA_VU).toEqual({
      off: `${ACTION}[title="Marquer comme vu"]`,
      on: `${ACTION}[title="Retirer des titres vus"]`,
    });
    expect(PANEL).toBe("section.nh-fiche-about dl.nh-fiche-facts");
    expect(ROW_SHAPE).toEqual({
      rowClass: "",
      label: "dt",
      value: "dd",
      starsRowStyle: "grid-column: span 2",
    });
    expect(HERO.spots).toEqual([
      {
        badges: "header.nh-fiche-hero div.nh-fiche-badges",
        rating: "header.nh-fiche-hero div.nh-fiche-badges > span.nh-rating",
      },
    ]);
    expect(HERO.look.sheet).toBe(CHIP_SHEET);
    expect(HERO.look.declarations).toEqual([
      "all: initial",
      "display: inline-flex",
      "vertical-align: middle",
    ]);
  });
});
