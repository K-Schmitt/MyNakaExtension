import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fichePagePorts } from "../src/content/ui/fiche-page-ports";
import {
  GRID,
  HERO,
  PANEL,
  ROW_SHAPE,
} from "../src/content/ui/front-dom-ancien";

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
const META = "section.dcf-hero div.dcf-hero-body p.dcf-meta";
const BODY = "section.dcf-hero div.dcf-hero-body";
const TITLE = "section.dcf-hero div.dcf-hero-body h1.dcf-title";

describe("the title page's ports on the classic front", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("panel() asks for exactly the classic info panel and returns what the doc has", () => {
    const found = { name: "panel" };
    const sel = "aside.dcf-aside div.dca-panel";
    const { doc, asked } = docOf({ [sel]: found });
    expect(fichePagePorts(doc, timer, DOM).panel()).toBe(found);
    expect(asked).toEqual([sel]);
  });

  it("panel() is null when the doc has none", () => {
    expect(fichePagePorts(docOf({}).doc, timer, DOM).panel()).toBeNull();
  });

  it("reads the season in the classic dropdown", () => {
    const sel = "button.dcf-season-dd";
    const { doc, asked } = docOf({
      [sel]: { textContent: "Saison 23· 22 épisodes" },
    });
    expect(fichePagePorts(doc, timer, DOM).dropdownSeason()).toBe(23);
    expect(asked).toEqual([sel]);
  });

  it("boxes() asks for the boxes inside the classic grid", () => {
    const { doc, asked } = docOf({});
    fichePagePorts(doc, timer, DOM).boxes();
    expect(asked).toEqual(["div.dcf-ep-grid div.dcf-ep"]);
  });

  it("puts the chip in p.dcf-meta when the header has it, ignoring h1.dcf-title", () => {
    const meta = { name: "meta" };
    const { doc, asked } = docOf({
      [META]: meta,
      [BODY]: { name: "body" },
      [TITLE]: { name: "title" },
    });
    const ports = fichePagePorts(doc, timer, DOM);
    expect(ports.badges()).toBe(meta);
    expect(asked).toEqual([META]);
    asked.length = 0;
    expect(ports.rating()).toBeNull();
    expect(asked).toEqual([META]);
  });

  it("falls back to right after h1.dcf-title without p.dcf-meta", () => {
    const body = { name: "body" };
    const title = { name: "title" };
    const { doc, asked } = docOf({ [BODY]: body, [TITLE]: title });
    const ports = fichePagePorts(doc, timer, DOM);
    expect(ports.badges()).toBe(body);
    expect(asked).toEqual([META, BODY]);
    expect(ports.rating()).toBe(title);
  });

  it("places nothing without the classic header", () => {
    const ports = fichePagePorts(docOf({}).doc, timer, DOM);
    expect(ports.badges()).toBeNull();
    expect(ports.rating()).toBeNull();
  });
});
