import { describe, expect, it } from "vitest";
import { nakaFront } from "../src/content/naka-front";

describe("nakaFront", () => {
  it.each([
    "nk_ui=classic",
    "nk_ui=classic; a=1",
    "a=1; nk_ui=classic; b=2",
    "a=1; nk_ui=classic",
    "a=1;nk_ui=classic",
    " nk_ui=classic ",
  ])(
    "tells the classic front by nk_ui=classic, wherever it sits: %j",
    (cookie) => {
      expect(nakaFront(cookie)).toBe("ancien");
    },
  );

  it.each([
    "",
    "a=1; b=2",
    "nk_ui=modern",
    "nk_ui=",
    "nk_ui",
    "nk_ui=CLASSIC",
    "nk_ui=classic2",
  ])(
    "tells the new front without that cookie or with another value: %j",
    (cookie) => {
      expect(nakaFront(cookie)).toBe("nouveau");
    },
  );

  it.each(["xnk_ui=classic", "nk_ui2=classic", "a=nk_ui=classic"])(
    "never reads a cookie whose name or value only contains it: %j",
    (cookie) => {
      expect(nakaFront(cookie)).toBe("nouveau");
    },
  );

  it.each(["nk_ui; nk_ui=classic", "nk_ui_; nk_ui=classic"])(
    "ignores a bare token without = before nk_ui=classic: %j",
    (cookie) => {
      expect(nakaFront(cookie)).toBe("ancien");
    },
  );

  it.each([
    ["nk_ui=modern; nk_ui=classic", "nouveau"],
    ["nk_ui=; nk_ui=classic", "nouveau"],
    ["nk_ui=classic; nk_ui=modern", "ancien"],
  ])("lets the first nk_ui decide: %j", (cookie, front) => {
    expect(nakaFront(cookie)).toBe(front);
  });
});
