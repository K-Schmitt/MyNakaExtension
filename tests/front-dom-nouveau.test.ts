import { describe, expect, it } from "vitest";
import { CHIP_SHEET } from "../src/content/ui/fiche-styles";
import {
  DEJA_VU,
  GRID,
  HERO,
  HOME,
  MA_LISTE,
  PANEL,
  ROW_SHAPE,
} from "../src/content/ui/front-dom-nouveau";
import { createRowPorts } from "../src/content/ui/home-row-dom";
import { ROW_SHEET } from "../src/content/ui/row-styles";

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

  it("hands the home row the new front's ports and sheet", () => {
    expect(HOME.rowPorts).toBe(createRowPorts);
    expect(HOME.sheet).toBe(ROW_SHEET);
    // The title rule of 8b2818c, literally.
    expect(HOME.sheet).toContain(
      ".mn-head-title{margin:0;font:700 32px/1.2 var(--font-display, var(--mn-font));letter-spacing:-0.64px;color:var(--mn-color-text);}",
    );
  });
});
