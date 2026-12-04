import { describe, expect, it } from "vitest";
import { type FrontDom, frontDom } from "../src/content/ui/front-dom";
import * as a from "../src/content/ui/front-dom-ancien";
import * as n from "../src/content/ui/front-dom-nouveau";
import { valuesOf } from "../src/ext/field-checks";

describe("frontDom", () => {
  it("hands each front its own anchors", () => {
    expect(frontDom("nouveau")).toEqual({
      home: n.HOME,
      panel: n.PANEL,
      rowShape: n.ROW_SHAPE,
      hero: n.HERO,
      grid: n.GRID,
      maListe: n.MA_LISTE,
      dejaVu: n.DEJA_VU,
    });
    expect(frontDom("ancien")).toEqual({
      home: a.HOME,
      panel: a.PANEL,
      rowShape: a.ROW_SHAPE,
      hero: a.HERO,
      grid: a.GRID,
      maListe: a.MA_LISTE,
      dejaVu: a.DEJA_VU,
    });
  });

  it("shares no slice between the fronts", () => {
    const keys = valuesOf<keyof FrontDom>({
      home: true,
      panel: true,
      rowShape: true,
      hero: true,
      grid: true,
      maListe: true,
      dejaVu: true,
    });
    for (const key of keys)
      expect(frontDom("ancien")[key]).not.toEqual(frontDom("nouveau")[key]);
  });
});
