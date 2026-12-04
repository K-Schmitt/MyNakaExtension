import { describe, expect, it } from "vitest";
import { type DejaVuDoc, dejaVuPorts } from "../src/content/ui/deja-vu-button";
import { DEJA_VU, GRID } from "../src/content/ui/front-dom-ancien";

const OFF = 'div.dcf-actions > button.dc-btn-soft[title="Marquer comme vu"]';
const ON =
  'div.dcf-actions > button.dc-btn-soft[title="Retirer des titres vus"]';
const SERIES =
  'div.dcf-actions > button.dc-btn-soft[title="Marquer toute la série comme vue"]';

function button() {
  return {
    clicks: 0,
    click() {
      this.clicks += 1;
    },
  };
}

/** A document that answers only the exact selectors given. */
function docOf(found: Record<string, ReturnType<typeof button>>) {
  const asked: string[] = [];
  const doc: DejaVuDoc = {
    querySelector: (selector) => {
      asked.push(selector);
      return found[selector] ?? null;
    },
    querySelectorAll: (() => []) as unknown as Document["querySelectorAll"],
  };
  return { doc, asked };
}

describe("The classic front's film « Déjà vu » button", () => {
  it("reads off through « Marquer comme vu »", () => {
    expect(
      dejaVuPorts(docOf({ [OFF]: button() }).doc, DEJA_VU, GRID).dejaVu(),
    ).toBe(false);
  });

  it("reads on through « Retirer des titres vus »", () => {
    expect(
      dejaVuPorts(docOf({ [ON]: button() }).doc, DEJA_VU, GRID).dejaVu(),
    ).toBe(true);
  });

  it("reads undefined without a button", () => {
    const { doc, asked } = docOf({});
    expect(dejaVuPorts(doc, DEJA_VU, GRID).dejaVu()).toBeUndefined();
    expect(asked).toEqual([OFF, ON]);
  });

  it("clicks the lit-off button once", () => {
    const off = button();
    dejaVuPorts(docOf({ [OFF]: off }).doc, DEJA_VU, GRID).clickDejaVu();
    expect(off.clicks).toBe(1);
  });

  it("never clicks a button that is already on", () => {
    const on = button();
    dejaVuPorts(docOf({ [ON]: on }).doc, DEJA_VU, GRID).clickDejaVu();
    expect(on.clicks).toBe(0);
  });

  it("clicks nothing off screen", () => {
    expect(() =>
      dejaVuPorts(docOf({}).doc, DEJA_VU, GRID).clickDejaVu(),
    ).not.toThrow();
  });

  it("turns a lit button off with one click", () => {
    const on = button();
    dejaVuPorts(docOf({ [ON]: on }).doc, DEJA_VU, GRID).clickDejaVuOff();
    expect(on.clicks).toBe(1);
  });

  it("never turns on a button that is off", () => {
    const off = button();
    dejaVuPorts(docOf({ [OFF]: off }).doc, DEJA_VU, GRID).clickDejaVuOff();
    expect(off.clicks).toBe(0);
  });

  it("turns nothing off off screen", () => {
    expect(() =>
      dejaVuPorts(docOf({}).doc, DEJA_VU, GRID).clickDejaVuOff(),
    ).not.toThrow();
  });
});

describe("the classic front's series page", () => {
  it("never reads the series' « Marquer toute la série comme vue » as a film's button", () => {
    const all = button();
    const { doc, asked } = docOf({ [SERIES]: all });
    const ports = dejaVuPorts(doc, DEJA_VU, GRID);
    expect(ports.dejaVu()).toBeUndefined();
    expect(asked).toEqual([OFF, ON]);
    ports.clickDejaVu();
    ports.clickDejaVuOff();
    expect(all.clicks).toBe(0);
  });

  it("reads and clicks an episode's « Vu » through the classic grid", () => {
    const vu = {
      ...button(),
      classList: { contains: (n: string) => n === "is-off" },
    };
    const row = {
      querySelector: (sel: string) =>
        sel === "span.dcf-ep-code"
          ? { textContent: "E03" }
          : sel === "button.dcf-vu"
            ? vu
            : null,
    };
    const asked: string[] = [];
    const doc = {
      querySelector: () => null,
      querySelectorAll: (sel: string) => {
        asked.push(sel);
        return [row];
      },
    } as unknown as DejaVuDoc;
    const ports = dejaVuPorts(doc, DEJA_VU, GRID);
    expect(ports.dejaVu(3)).toBe(false);
    ports.clickDejaVu(3);
    expect(vu.clicks).toBe(1);
    expect(asked).toEqual([
      "div.dcf-ep-grid div.dcf-ep",
      "div.dcf-ep-grid div.dcf-ep",
    ]);
  });
});
