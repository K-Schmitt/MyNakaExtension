import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type HomeRowDom, homeRowPorts } from "../src/content/ui/home-row-page";
import type { KeeperPorts } from "../src/content/ui/row-keeper";

const PORTS = { name: "keeper ports" } as unknown as KeeperPorts;

describe("the home row's ports in the real document", () => {
  // The visibility watch is built at construction from the page's window: a window without an observer.
  beforeEach(() => {
    vi.stubGlobal("window", {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("hands over the sheet of the front it was given", () => {
    const home: HomeRowDom = { rowPorts: () => PORTS, sheet: ".front{}" };
    const ports = homeRowPorts({} as Document, home);
    expect(ports.sheet).toBe(".front{}");
  });

  it("builds the keeper's ports with the front's maker, for the document and the host", () => {
    const rowPorts = vi.fn((_doc: Document, _host: HTMLElement) => PORTS);
    const doc = {} as Document;
    const host = {} as HTMLElement;
    const ports = homeRowPorts(doc, { rowPorts, sheet: "" });
    expect(ports.keeper(host as never)).toBe(PORTS);
    expect(rowPorts).toHaveBeenCalledTimes(1);
    expect(rowPorts.mock.calls[0]?.[0]).toBe(doc);
    expect(rowPorts.mock.calls[0]?.[1]).toBe(host);
  });
});
