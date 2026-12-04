// The only place that picks a front: each front's anchors, assembled once, and the choice between them.
// Nothing else imports a front's file.

import type { NakaFront } from "../naka-front";
import type { DejaVuAnchors } from "./deja-vu-button";
import type { FichePageDom } from "./fiche-page-ports";
import * as ancien from "./front-dom-ancien";
import * as nouveau from "./front-dom-nouveau";
import type { HomeRowDom } from "./home-row-page";
import type { MaListeAnchors } from "./ma-liste-button";

export type FrontDom = FichePageDom & {
  home: HomeRowDom;
  maListe: MaListeAnchors;
  dejaVu: DejaVuAnchors;
};

const ANCIEN: FrontDom = {
  home: ancien.HOME,
  panel: ancien.PANEL,
  rowShape: ancien.ROW_SHAPE,
  hero: ancien.HERO,
  grid: ancien.GRID,
  maListe: ancien.MA_LISTE,
  dejaVu: ancien.DEJA_VU,
};

const NOUVEAU: FrontDom = {
  home: nouveau.HOME,
  panel: nouveau.PANEL,
  rowShape: nouveau.ROW_SHAPE,
  hero: nouveau.HERO,
  grid: nouveau.GRID,
  maListe: nouveau.MA_LISTE,
  dejaVu: nouveau.DEJA_VU,
};

export function frontDom(front: NakaFront): FrontDom {
  return front === "ancien" ? ANCIEN : NOUVEAU;
}
