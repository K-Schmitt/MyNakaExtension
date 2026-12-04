import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  EPISODE_STARS_SHEET,
  PANEL_STARS_SHEET,
} from "../src/content/ui/fiche-styles";
import { ROW_SHAPE } from "../src/content/ui/front-dom-ancien";
import type { FicheInfo } from "../src/ext/fiche-answers";
import {
  FILM_PATH,
  ficheEvent,
  linked,
  SERIES_PATH,
  seasonEvent,
  seriesEvent,
  settle,
} from "./fiche-controller-fakes";
import {
  checked,
  deepParts,
  FILM_FACTS,
  fakeUi,
  SERIES_FACTS,
  starsOf,
  texts,
} from "./fiche-ui-world";
import { FakeElement } from "./ui-fakes";

const product = (over: Partial<NonNullable<FicheInfo["product"]>> = {}) => ({
  state: "linked" as const,
  product: {
    id: 55,
    average: 6.9,
    mine: 7,
    label: { title: "Solaris", year: 1972 },
    canUndo: false,
    canRemove: true,
    protected: false,
    ...over,
  },
});

async function film(info: FicheInfo = product()) {
  const t = fakeUi(FILM_PATH);
  t.controller.event(ficheEvent());
  t.ofType("fiche-info")[0]?.answer(info);
  await settle();
  return t;
}

async function series() {
  const t = fakeUi(SERIES_PATH);
  t.controller.event(seriesEvent());
  t.ofType("fiche-info")[0]?.answer(linked(66, 5));
  await settle();
  return t;
}

/** The label of each of the panel's rows, in order: the first span's text. */
const rowLabels = (panel: FakeElement) =>
  panel.children.map((row) => (row.children[0] as FakeElement).textContent);

/** The title's stars, in the « Ta note » row. */
const titleStars = (t: ReturnType<typeof fakeUi>) =>
  starsOf(deepParts(t.kept.ours()[1] as FakeElement));

const valueSpan = (row: FakeElement | undefined) =>
  row?.children[1] as FakeElement | undefined;

describe("the SensCritique rows in Naka's « À propos » facts", () => {
  it.each([
    ["a film's 7-fact list", film, FILM_FACTS],
    ["a series' 7-fact list", series, SERIES_FACTS],
  ])(
    "on %s, they are the last two children, after Naka's facts",
    async (_n, open, naka) => {
      const t = await open();
      const panel = t.kept.panel();
      expect(rowLabels(panel)).toEqual([...naka, "SensCritique", "Ta note"]);
      expect(t.kept.ours()).toEqual(panel.children.slice(-2));
    },
  );

  it("copies Naka's fact shape: a bare div, a dt label, a dd value", async () => {
    const t = await film();
    for (const row of t.kept.ours()) {
      expect(row.tag).toBe("div");
      expect(row.className).toBe("");
      expect(row.children.map((c) => (c as FakeElement).tag)).toEqual([
        "dt",
        "dd",
      ]);
    }
    expect(rowLabels(t.kept.panel()).slice(-2)).toEqual([
      "SensCritique",
      "Ta note",
    ]);
  });

  it("lets the « Ta note » row span two columns of the facts grid", async () => {
    const t = await film();
    const [average, mine] = t.kept.ours();
    expect(mine?.style.cssText).toBe("grid-column: span 2");
    expect(average?.style.cssText).toBe("");
  });

  it("shows the average « 6,9 / 10 », and ten stars with the owner's rating", async () => {
    const t = await film();
    const [average, mine] = t.kept.ours();
    expect(valueSpan(average)?.textContent).toBe("6,9 / 10");
    const stars = deepParts(valueSpan(mine) as FakeElement);
    expect(starsOf(stars)).toHaveLength(10);
    expect(checked(stars)).toEqual(["7 sur 10"]);
  });

  it("names the stars after the SensCritique title they rate", async () => {
    const t = await film();
    const group = deepParts(t.kept.ours()[1] as FakeElement).find(
      (el) => el.attributes.role === "radiogroup",
    );
    expect(group?.attributes["aria-label"]).toBe(
      "Noter «\u202FSolaris (1972)\u202F» sur SensCritique",
    );
  });

  it("shows « — » without an average, and before the worker answers", async () => {
    const t = await film(product({ average: null }));
    expect(valueSpan(t.kept.ours()[0])?.textContent).toBe("—");
    const early = fakeUi(FILM_PATH);
    early.controller.event(ficheEvent());
    const [average, mine] = early.kept.ours();
    expect(valueSpan(average)?.textContent).toBe("—");
    expect(texts(deepParts(valueSpan(mine) as FakeElement))).toEqual(["—"]);
  });

  it("puts the stars in a closed host, and stops input at the rows", async () => {
    const t = await film();
    const [average, mine] = t.kept.ours() as FakeElement[];
    const host = valueSpan(mine)?.children[0] as FakeElement;
    expect(host.shadowInit).toEqual([{ mode: "closed" }]);
    const panelClicks: unknown[] = [];
    t.kept.panel().addEventListener("click", (e) => panelClicks.push(e));
    (average as FakeElement).click(true);
    starsOf(deepParts(mine as FakeElement))[2]?.click(true);
    expect(panelClicks).toEqual([]);
  });

  it("lays the stars on one line, without the « 7/10 » the row has no room for", async () => {
    const t = await film();
    const mine = t.kept.ours()[1] as FakeElement;
    const host = deepParts(mine).find((el) => el.shadowInit.length > 0);
    const style = host?.shadow.children.find(
      (c) => c instanceof FakeElement && c.tag === "style",
    ) as FakeElement | undefined;
    expect(style?.textContent).toBe(PANEL_STARS_SHEET);
    expect(PANEL_STARS_SHEET.startsWith(EPISODE_STARS_SHEET)).toBe(true);
    expect(PANEL_STARS_SHEET).toContain(
      ".mn-row--stars{flex-wrap:nowrap;justify-content:flex-end;}",
    );
    expect(PANEL_STARS_SHEET).toContain(".mn-stars-value{display:none;}");
    expect(EPISODE_STARS_SHEET).not.toContain("display:none");
  });

  it("keeps the series' stars (and the focus on them) while the episode ratings come in", async () => {
    const t = fakeUi(SERIES_PATH);
    t.page.shown = 1;
    t.controller.event(seriesEvent());
    t.controller.event(seasonEvent(1));
    t.ofType("fiche-info")[0]?.answer(linked(66, 5));
    await settle();
    t.ofType("fiche-season")[0]?.answer({
      episodes: [{ episode: 1, productId: 101, average: 7 }],
    });
    await settle();
    const before = titleStars(t)[4];
    before?.focus();
    t.ofType("fiche-mine")[0]?.answer({ mine: 6, average: null });
    await settle();
    expect(t.last()?.episodes.get(1)?.mine).toBe(6);
    expect(titleStars(t)[4]).toBe(before);
    expect(FakeElement.focused).toBe(before);
  });

  it("keeps the stars through an undo on its way and its ending", async () => {
    const t = await film(product({ canUndo: true }));
    const before = titleStars(t)[2];
    t.controller.undo();
    expect(t.last()?.pending).toBe("undo");
    expect(titleStars(t)[2]).toBe(before);
    t.ofType("fiche-undo")[0]?.answer({ refused: "expired" });
    await settle();
    expect(t.last()?.outcome?.kind).toBe("undo-refused");
    expect(titleStars(t)[2]).toBe(before);
  });

  it("builds the stars again when the rating or the product changes", async () => {
    const t = await film(product({ canUndo: true }));
    const first = titleStars(t)[2];
    t.controller.undo();
    t.ofType("fiche-undo")[0]?.answer({ ok: true, maListe: "none" });
    await settle();
    t.ofType("fiche-info")[1]?.answer(product({ mine: 6 }));
    await settle();
    const second = titleStars(t)[2];
    expect(second).not.toBe(first);
    expect(checked(deepParts(t.kept.ours()[1] as FakeElement))).toEqual([
      "6 sur 10",
    ]);
    t.controller.undo();
    t.ofType("fiche-undo")[1]?.answer({ ok: true, maListe: "none" });
    await settle();
    t.ofType("fiche-info")[2]?.answer(product({ id: 56, mine: 6 }));
    await settle();
    expect(titleStars(t)[2]).not.toBe(second);
  });

  it("sends the rating on a trusted star click only", async () => {
    const t = await film();
    const stars = () => starsOf(deepParts(t.kept.ours()[1] as FakeElement));
    stars()[7]?.click(false);
    expect(t.ofType("fiche-rate")).toEqual([]);
    stars()[7]?.click(true);
    expect(t.ofType("fiche-rate").map((c) => c.msg.type)).toEqual([
      "fiche-rate",
    ]);
  });

  it("are back once each after Naka redraws the aside, the actions right after the panel", async () => {
    const t = await film();
    t.kept.redraw();
    expect(t.kept.ours()).toEqual([]);
    t.pageChanged();
    t.pageChanged();
    const panel = t.kept.panel();
    expect(rowLabels(panel)).toEqual([
      ...FILM_FACTS,
      "SensCritique",
      "Ta note",
    ]);
    const after = t.kept.about.children;
    expect(after.indexOf(t.kept.actions() as FakeElement)).toBe(
      after.indexOf(panel) + 1,
    );
    const hosts = after.filter((c) => (c as FakeElement).shadowInit?.length);
    expect(hosts).toHaveLength(1);
  });

  it("go back to the end when Naka adds a row after them", async () => {
    const t = await film();
    const panel = t.kept.panel();
    const late = panel.children[0] as FakeElement;
    panel.appendChild(late);
    t.pageChanged();
    expect(panel.children.slice(-2)).toEqual(t.kept.ours());
    expect(panel.children).toHaveLength(FILM_FACTS.length + 2);
  });

  it("come off with the actions when the tab leaves the title page", async () => {
    const t = await film();
    t.controller.path("/");
    expect(t.kept.ours()).toEqual([]);
    expect(t.kept.actions()).toBeUndefined();
    expect(t.watching()).toBe(false);
  });

  it("leave no separate block: the old panel modules are gone", () => {
    expect(existsSync("src/content/ui/fiche-panel.ts")).toBe(false);
    expect(existsSync("src/content/ui/fiche-panel-block.ts")).toBe(false);
  });
});

describe("the SensCritique rows in the classic front's info panel", () => {
  async function classic() {
    const t = fakeUi(FILM_PATH, [], undefined, { rowShape: ROW_SHAPE });
    t.controller.event(ficheEvent());
    t.ofType("fiche-info")[0]?.answer(product());
    await settle();
    return t;
  }

  it("copies the classic row shape: a div.dcf-info-row, a span label, a span value", async () => {
    const t = await classic();
    expect(t.kept.ours()).toHaveLength(2);
    for (const row of t.kept.ours()) {
      expect(row.tag).toBe("div");
      expect(row.className).toBe("dcf-info-row");
      expect(row.children.map((c) => (c as FakeElement).tag)).toEqual([
        "span",
        "span",
      ]);
    }
  });

  it("gives neither row an inline style", async () => {
    const t = await classic();
    for (const row of t.kept.ours()) expect(row.style.cssText).toBe("");
  });

  it("keeps them the last two children, in order", async () => {
    const t = await classic();
    expect(rowLabels(t.kept.panel()).slice(-2)).toEqual([
      "SensCritique",
      "Ta note",
    ]);
    const stars = deepParts(valueSpan(t.kept.ours()[1]) as FakeElement);
    expect(starsOf(stars)).toHaveLength(10);
    expect(checked(stars)).toEqual(["7 sur 10"]);
  });
});
