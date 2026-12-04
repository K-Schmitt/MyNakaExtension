import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fichePagePorts } from "../src/content/ui/fiche-page-ports";
import {
  GRID,
  HERO,
  PANEL,
  ROW_SHAPE,
} from "../src/content/ui/front-dom-nouveau";

/** A document that answers only the exact selector strings it was given. */
function docOf(one: Record<string, unknown>) {
  const asked: string[] = [];
  const doc = {
    querySelector: (sel: string) => {
      asked.push(sel);
      return sel in one ? one[sel] : null;
    },
    querySelectorAll: (sel: string) => {
      asked.push(sel);
      return [];
    },
  };
  return { doc: doc as unknown as Document, asked };
}

const timer = { set: () => 0, clear: () => {} };
const DOM = { panel: PANEL, rowShape: ROW_SHAPE, grid: GRID, hero: HERO };
const BADGES = "header.nh-fiche-hero div.nh-fiche-badges";
const RATING = "header.nh-fiche-hero div.nh-fiche-badges > span.nh-rating";
const DROPDOWN = 'button.nh-select-trigger[aria-label="Saison"]';

describe("the title page's ports in the real document", () => {
  // The visibility watch is built at construction from the page's window: a window without an observer.
  beforeEach(() => {
    vi.stubGlobal("window", {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it.each([
    ["panel", PANEL],
    ["badges", BADGES],
  ] as const)(
    "%s() asks for exactly %s and returns what the doc has",
    (port, sel) => {
      const found = { name: port };
      const { doc, asked } = docOf({ [sel]: found });
      expect(fichePagePorts(doc, timer, DOM)[port]()).toBe(found);
      expect(asked).toEqual([sel]);
    },
  );

  it.each(["panel", "badges", "rating"] as const)(
    "%s() is null when the doc has none",
    (port) => {
      expect(fichePagePorts(docOf({}).doc, timer, DOM)[port]()).toBeNull();
    },
  );

  it("rating() asks for the badges first and returns the rating when the doc has both", () => {
    const found = { name: "rating" };
    const { doc, asked } = docOf({
      [BADGES]: { name: "badges" },
      [RATING]: found,
    });
    expect(fichePagePorts(doc, timer, DOM).rating()).toBe(found);
    expect(asked).toEqual([BADGES, RATING]);
  });

  it("rating() is null, asking only for the badges, when the doc has the rating alone", () => {
    const { doc, asked } = docOf({ [RATING]: { name: "rating" } });
    expect(fichePagePorts(doc, timer, DOM).rating()).toBeNull();
    expect(asked).toEqual([BADGES]);
  });

  it("hands the UI the chip look it was given", () => {
    expect(fichePagePorts(docOf({}).doc, timer, DOM).chipLook).toBe(HERO.look);
  });

  it("reads the season in the Saison trigger", () => {
    const { doc, asked } = docOf({
      [DROPDOWN]: { textContent: "Saison 4 · 10 ép." },
    });
    expect(fichePagePorts(doc, timer, DOM).dropdownSeason()).toBe(4);
    expect(asked).toEqual([DROPDOWN]);
  });

  it("hands the UI the front's row shape", () => {
    expect(fichePagePorts(docOf({}).doc, timer, DOM).rowShape).toBe(ROW_SHAPE);
  });

  it("tells the clock's time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_234_567);
    expect(fichePagePorts(docOf({}).doc, timer, DOM).now()).toBe(1_234_567);
  });
});
