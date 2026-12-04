import { describe, expect, it } from "vitest";
import type { ElementLike } from "../src/content/ui/dom-like";
import {
  clickEpisodeVu,
  dropdownSeason,
  episodeBoxes,
  episodeVuState,
  gridPorts,
} from "../src/content/ui/fiche-grid-dom";
import { GRID } from "../src/content/ui/front-dom-ancien";

type Slice = {
  textContent?: string | null;
  nextElementSibling?: unknown;
  after?: (host: unknown) => void;
  querySelector?: (sel: string) => unknown;
};

/** A node that answers `querySelector` from its own selector map only: a wrong selector finds nothing. */
function node(parts: Record<string, Slice | null>, own: Slice = {}): Slice {
  return {
    ...own,
    querySelector: (sel) => (sel in parts ? parts[sel] : null),
  };
}

/** A document that answers only the exact selector strings it was given. */
function docOf(
  one: Record<string, Slice | null>,
  all: Record<string, Slice[]> = {},
) {
  const asked: string[] = [];
  const doc = {
    querySelector: (sel: string) => {
      asked.push(sel);
      return sel in one ? one[sel] : null;
    },
    querySelectorAll: (sel: string) => {
      asked.push(sel);
      return sel in all ? all[sel] : [];
    },
  };
  return { doc: doc as unknown as Document, asked };
}

const host = {} as unknown as ElementLike;
/** The episode boxes, read only inside the classic front's grid. */
const ROW = "div.dcf-ep-grid div.dcf-ep";

describe("the episode boxes of the classic front's grid", () => {
  it("lists the div.dcf-ep of div.dcf-ep-grid and nothing else", () => {
    const row = node({});
    const { doc, asked } = docOf({}, { [ROW]: [row] });
    const boxes = episodeBoxes(doc, GRID);
    expect(asked).toEqual([ROW]);
    expect(boxes.map((b) => b.key)).toEqual([row]);
  });

  it("reads the code in span.dcf-ep-code and the title in p.dcf-ep-title", () => {
    const row = node({
      "span.dcf-ep-code": { textContent: "E12" },
      "p.dcf-ep-title": { textContent: "Pilote" },
    });
    const [box] = episodeBoxes(docOf({}, { [ROW]: [row] }).doc, GRID);
    expect(box?.code()).toBe("E12");
    expect(box?.title()).toBe("Pilote");
    const [bare] = episodeBoxes(docOf({}, { [ROW]: [node({})] }).doc, GRID);
    expect(bare?.code()).toBeUndefined();
    expect(bare?.title()).toBeUndefined();
  });
});

describe("the badge host in the thumb of a box", () => {
  const thumbAt = () => {
    const appended: unknown[] = [];
    const thumb = {
      children: [],
      getBoundingClientRect: () => ({ top: 0, left: 0, right: 100 }),
      append: (h: unknown) => appended.push(h),
    };
    return { thumb, appended };
  };
  const badgeHost = (parent: unknown = null) => {
    const set: string[][] = [];
    const el = {
      parentNode: parent,
      style: { setProperty: (...args: string[]) => set.push(args) },
    };
    return { el: el as unknown as ElementLike, set };
  };
  const boxOf = (parts: Record<string, Slice | null>) =>
    episodeBoxes(docOf({}, { [ROW]: [node(parts)] }).doc, GRID)[0];

  it("puts the badge host in div.dcf-ep-thumb with its right offset", () => {
    const { thumb, appended } = thumbAt();
    const { el, set } = badgeHost();
    boxOf({ "div.dcf-ep-thumb": thumb as unknown as Slice })?.placeBadge(el);
    expect(appended).toEqual([el]);
    expect(set).toEqual([["right", "8px", "important"]]);
  });

  it("leaves it alone when already inside", () => {
    const { thumb, appended } = thumbAt();
    const { el, set } = badgeHost(thumb);
    boxOf({ "div.dcf-ep-thumb": thumb as unknown as Slice })?.placeBadge(el);
    expect(appended).toEqual([]);
    expect(set).toEqual([]);
  });

  it("does nothing without a thumb", () => {
    const { el, set } = badgeHost();
    expect(() => boxOf({})?.placeBadge(el)).not.toThrow();
    expect(set).toEqual([]);
  });
});

describe("the stars host after the title of a box", () => {
  const starsBox = (title: Slice | null) =>
    episodeBoxes(
      docOf({}, { [ROW]: [node({ "p.dcf-ep-title": title })] }).doc,
      GRID,
    )[0];

  it("puts the stars host right after p.dcf-ep-title", () => {
    const calls: unknown[] = [];
    starsBox({
      nextElementSibling: null,
      after: (h) => calls.push(h),
    })?.placeStars(host);
    expect(calls).toEqual([host]);
  });

  it("leaves it where it already is", () => {
    const calls: unknown[] = [];
    starsBox({
      nextElementSibling: host,
      after: (h) => calls.push(h),
    })?.placeStars(host);
    expect(calls).toEqual([]);
  });

  it("does nothing without a title", () => {
    expect(() => starsBox(null)?.placeStars(host)).not.toThrow();
  });
});

describe("the grid and the season dropdown", () => {
  const SEASON = "button.dcf-season-dd";
  const ports = (one: Record<string, Slice | null>) => {
    const { doc, asked } = docOf(one);
    return { asked, ...gridPorts(doc, () => 800, GRID) };
  };

  it("finds the grid by div.dcf-ep-grid", () => {
    const grid = ports({ "div.dcf-ep-grid": {} });
    expect(grid.hasEpisodeGrid()).toBe(true);
    expect(grid.asked).toEqual(["div.dcf-ep-grid"]);
    expect(ports({}).hasEpisodeGrid()).toBe(false);
  });

  it("orders the episodes on screen from the boxes of the grid only", () => {
    const grid = ports({});
    grid.visibleFirst([3, 4]);
    expect(grid.asked).toEqual([ROW]);
  });

  it("reads the season in button.dcf-season-dd", () => {
    const read = (one: Record<string, Slice | null>) =>
      dropdownSeason(docOf(one).doc, GRID);
    const grid = ports({ [SEASON]: { textContent: "Saison 23· 22 épisodes" } });
    expect(grid.shownSeason()).toBe(23);
    expect(grid.asked).toEqual([SEASON]);
    expect(ports({}).shownSeason()).toBeUndefined();
    expect(read({})).toBeNull();
    expect(read({ [SEASON]: { textContent: "Spéciaux" } })).toBeUndefined();
  });
});

describe("the « Vu » button of an episode box", () => {
  const vuBox = (code: string, classes: string[]) => {
    const button = {
      clicks: 0,
      classList: { contains: (name: string) => classes.includes(name) },
      click() {
        this.clicks += 1;
      },
    };
    const row = node({
      "span.dcf-ep-code": { textContent: code },
      "button.dcf-vu": button as unknown as Slice,
    });
    return { row, button };
  };

  it("reads an episode's « Vu » in the box of that code", () => {
    const off = vuBox("E03", ["dcf-vu", "is-toggle", "is-off"]);
    const on = vuBox("E04", ["dcf-vu", "is-toggle"]);
    const { doc } = docOf({}, { [ROW]: [off.row, on.row] });
    expect(episodeVuState(doc, 3, GRID)).toBe(false);
    expect(episodeVuState(doc, 4, GRID)).toBe(true);
    expect(episodeVuState(doc, 5, GRID)).toBeUndefined();
  });

  it("clicks the « Vu » of its own box, once, only while off", () => {
    const one = vuBox("E03", ["dcf-vu", "is-toggle", "is-off"]);
    const two = vuBox("E04", ["dcf-vu", "is-toggle"]);
    const { doc } = docOf({}, { [ROW]: [one.row, two.row] });
    clickEpisodeVu(doc, 3, GRID);
    expect([one.button.clicks, two.button.clicks]).toEqual([1, 0]);
    clickEpisodeVu(doc, 4, GRID);
    expect([one.button.clicks, two.button.clicks]).toEqual([1, 0]);
    expect(() => clickEpisodeVu(doc, 9, GRID)).not.toThrow();
  });
});
