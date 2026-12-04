import { describe, expect, it } from "vitest";
import { HOME } from "../src/content/ui/front-dom-ancien";
import { createRowPorts } from "../src/content/ui/home-row-dom-ancien";
import { ROW_SHEET_ANCIEN } from "../src/content/ui/row-styles";

describe("the classic front's anchors", () => {
  it("keeps the classic front's home row", () => {
    expect(HOME.rowPorts).toBe(createRowPorts);
    expect(HOME.sheet).toBe(ROW_SHEET_ANCIEN);
  });
});
