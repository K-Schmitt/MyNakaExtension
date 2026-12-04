// Naka's own « Déjà vu » button on a film page, found through the anchors of the front in use
// (front-dom-nouveau.ts, front-dom-ancien.ts): one selector while it is off, one while it is on. An episode's
// is the « Vu » button of its row (fiche-grid-dom). Read, and clicked once: `clickDejaVu` only on an off
// button (to light it, after a rating), `clickDejaVuOff` only on a lit film button (to take the title out of
// the seen ones, after « Annuler » or « Retirer la note »), so each click turns it one way only. Naka's page
// then sends its own request and the button follows.


import type { FichePorts } from "../fiche-ports";
import {
  clickEpisodeVu,
  episodeVuState,
  type GridAnchors,
} from "./fiche-grid-dom";

/** What a front's film page calls the button: its selector while off, and while on. */
export type DejaVuAnchors = { off: string; on: string };

export type DejaVuButton = { click(): void };
export type DejaVuDoc = {
  querySelector(selector: string): DejaVuButton | null;
  querySelectorAll: Document["querySelectorAll"];
};

/** The film's button: undefined when absent, else whether it is on. */
function filmState(
  doc: DejaVuDoc,
  anchors: DejaVuAnchors,
): boolean | undefined {
  if (doc.querySelector(anchors.off) !== null) return false;
  return doc.querySelector(anchors.on) === null ? undefined : true;
}

export function dejaVuPorts(
  doc: DejaVuDoc,
  anchors: DejaVuAnchors,
  grid: GridAnchors,
): Pick<FichePorts, "dejaVu" | "clickDejaVu" | "clickDejaVuOff"> {
  return {
    dejaVu: (episode) =>
      episode === undefined
        ? filmState(doc, anchors)
        : episodeVuState(doc, episode, grid),
    clickDejaVu(episode) {
      if (episode !== undefined) clickEpisodeVu(doc, episode, grid);
      else doc.querySelector(anchors.off)?.click();
    },
    clickDejaVuOff() {
      doc.querySelector(anchors.on)?.click();
    },
  };
}
