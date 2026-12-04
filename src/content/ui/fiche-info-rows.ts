// The two SensCritique rows at the end of Naka's info panel, in Naka's own style: « SensCritique » and the
// average, « Ta note » and the ten stars. They copy the shape of Naka's own rows on the front shown (its tags,
// its class, the inline style of the stars row) so its styles apply; the stars sit in a closed host inside the
// value. The row keeper puts them back at the end of the panel whenever Naka redraws the section. Input stops
// at the rows. Texts go through textContent; the stars are built again only when what they show changed, so
// their focus stays.

import type { FicheProduct } from "../../ext/fiche-answers";
import type { FicheView } from "../fiche-view";
import type { DocLike, ElementLike } from "./dom-like";
import {
  averageLine,
  episodeStarsName,
  labelLine,
  MINE_LABEL,
  NO_VALUE,
  PANEL_TITLE,
} from "./fiche-copy";
import { type FicheHandlers, ficheStars } from "./fiche-handlers";
import { type PanelPlace, rowsPorts } from "./fiche-panel-dom";
import { PANEL_STARS_SHEET } from "./fiche-styles";
import { ROW_STOPPED_EVENTS, stopAtHost } from "./input-stop";
import { type Maker, textLine } from "./rating-render";
import { createClosedHost } from "./row-host";
import { createRowKeeper } from "./row-keeper";
import type { SeenWatch } from "./star-visibility";

const STARS_DECLARATIONS = [
  "all: initial",
  "display: inline-block",
  "vertical-align: middle",
];

/** How Naka's own rows are made on this front, which ours copy. */
export type InfoRowShape = {
  /** The class of the row, "" for none. */
  rowClass: string;
  label: "dt" | "span";
  value: "dd" | "span";
  /** The inline style of the « Ta note » row, "" for none. */
  starsRowStyle: string;
};

export type FicheRowsPorts = PanelPlace & {
  doc: Pick<DocLike, "createElement">;
  seen: SeenWatch;
  rowShape: InfoRowShape;
};

function infoRow(doc: Maker, shape: InfoRowShape, label: string, style = "") {
  const row = doc.createElement("div");
  if (shape.rowClass !== "") row.className = shape.rowClass;
  if (style !== "") row.style.cssText = style;
  const name = doc.createElement(shape.label);
  name.textContent = label;
  const value = doc.createElement(shape.value);
  row.appendChild(name);
  row.appendChild(value);
  stopAtHost(row, ROW_STOPPED_EVENTS);
  return { row, value };
}

function averageText(product: FicheProduct | undefined): string {
  const average = product?.average;
  return average == null ? NO_VALUE : averageLine(average);
}

function starsOf(
  ports: Pick<FicheRowsPorts, "doc" | "seen">,
  slot: object,
  product: FicheProduct | undefined,
  handlers: FicheHandlers,
): ElementLike {
  const { doc, seen } = ports;
  if (product === undefined) return textLine(doc, NO_VALUE);
  const name = episodeStarsName(labelLine(product.label));
  const watch = { watch: seen, slot };
  return ficheStars(doc, product.mine, handlers.rateTitle, watch, name);
}

// Made on the first show, never while the tab's entry runs (the title page may never come).
function createRows(ports: FicheRowsPorts) {
  const { doc, rowShape } = ports;
  const average = infoRow(doc, rowShape, PANEL_TITLE);
  const mine = infoRow(doc, rowShape, MINE_LABEL, rowShape.starsRowStyle);
  const stars = createClosedHost(
    doc,
    "span",
    STARS_DECLARATIONS,
    PANEL_STARS_SHEET,
  );
  mine.value.appendChild(stars.host);
  const rows = [average.row, mine.row];
  return {
    first: average.row,
    average: average.value,
    stars: stars.root,
    keeper: createRowKeeper(rowsPorts(ports, rows)),
  };
}

export function createFicheRows(ports: FicheRowsPorts): {
  show(view: FicheView, handlers: FicheHandlers): void;
  hide(): void;
  reveal(): void;
} {
  let made: ReturnType<typeof createRows> | undefined;
  let drawn: { key: string; handlers: FicheHandlers } | undefined;
  return {
    show(view, handlers) {
      made ??= createRows(ports);
      const product = view.info?.product;
      const text = averageText(product);
      // An equal write would still replace the text node: one page change less for every watcher.
      if (made.average.textContent !== text) made.average.textContent = text;
      const key = JSON.stringify([product?.id, product?.mine, product?.label]);
      if (drawn?.key !== key || drawn.handlers !== handlers) {
        drawn = { key, handlers };
        made.stars.replaceChildren(starsOf(ports, made, product, handlers));
      }
      made.keeper.start();
    },
    hide() {
      made?.keeper.stop();
    },
    reveal() {
      made?.first.scrollIntoView({ behavior: "smooth", block: "center" });
    },
  };
}
