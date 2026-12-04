import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { strings } from "./naka-bridge-fakes";

// The isolated-world entry against a fake Naka page and a fake `chrome`: what it binds, and where the
// page's token goes.
const EXT = "abcdefghijklmnopabcdefghijklmnop";
const TOKEN = "NAKA-TOKEN-MARKER-5e1f";
const EMAIL = "owner@example.test";
const PLAYER = "https://naka.cx/player?id=3&type=movie";

type Listener = (
  msg: unknown,
  sender: object,
  respond: (answer: unknown) => void,
) => boolean;
type PageListener = (ev: {
  source: unknown;
  origin: string;
  data: unknown;
}) => void;

const runtimeListeners: Listener[] = [];
const toWorker: unknown[] = [];
const intervals: { ms: number; fn: () => void }[] = [];
const pageListeners: { type: string; fn: PageListener; capture?: boolean }[] =
  [];
const documentListeners: { type: string; fn: unknown; capture: boolean }[] = [];
const requests: { url: string; init: RequestInit }[] = [];
// What the entry sent while it loaded, kept apart from what later tests make it send.
const sentAtLoad: unknown[] = [];
let readsAtLoad = 0;

const page = {
  addEventListener: (type: string, fn: PageListener, capture?: boolean) => {
    pageListeners.push({ type, fn, capture });
  },
};
const player = {
  video: null as null | {
    currentTime: number;
    duration: number;
    currentSrc: string;
  },
};

const COOKIE = "nk_ui=classic; sid=COOKIE-MARKER-9a2c";
let cookieReads = 0;

const frontsAsked: string[] = [];

vi.mock("../src/content/ui/front-dom", async () => {
  const real = await vi.importActual<
    typeof import("../src/content/ui/front-dom")
  >("../src/content/ui/front-dom");
  return {
    ...real,
    frontDom: (front: "ancien" | "nouveau") => {
      frontsAsked.push(front);
      return real.frontDom(front);
    },
  };
});

const settle = () => new Promise((resolve) => setImmediate(resolve));

beforeAll(async () => {
  vi.stubGlobal("chrome", {
    runtime: {
      id: EXT,
      onMessage: { addListener: (fn: Listener) => runtimeListeners.push(fn) },
      // The worst Chrome does to a content script: a context gone at load, a worker that never answers.
      sendMessage: (msg: unknown) => {
        toWorker.push(msg);
        if (toWorker.length === 1)
          throw new Error("Extension context invalidated.");
        return Promise.reject(new Error("Receiving end does not exist."));
      },
    },
  });
  vi.stubGlobal("window", page);
  vi.stubGlobal("location", { href: PLAYER });
  vi.stubGlobal("localStorage", {
    getItem: (key: string) =>
      key === "nakastream-auth"
        ? JSON.stringify({
            state: { token: TOKEN, user: { id: 77, email: EMAIL } },
          })
        : null,
  });
  vi.stubGlobal("document", {
    get cookie() {
      cookieReads += 1;
      return COOKIE;
    },
    addEventListener: (type: string, fn: unknown, capture: boolean) => {
      documentListeners.push({ type, fn, capture });
    },
    querySelector: (selector: string) =>
      selector === "video" ? player.video : null,
  });
  vi.stubGlobal("setInterval", (fn: () => void, ms: number) => {
    intervals.push({ ms, fn });
    return intervals.length;
  });
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    requests.push({ url, init });
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ contentIds: [1, 2], limit: 500 }),
    };
  });
  // Without isolation, the entry may already be loaded by another file: run it again on this page.
  vi.resetModules();
  await import("../src/content/naka-isolated");
  sentAtLoad.push(...toWorker);
  readsAtLoad = cookieReads;
});

afterAll(() => {
  vi.unstubAllGlobals();
});

function ask(msg: unknown, sender: object = { id: EXT }) {
  const answers: unknown[] = [];
  const listener = runtimeListeners[0] as Listener;
  const async = listener(msg, sender, (answer) => answers.push(answer));
  return { answers, async };
}

describe("isolated-world entry", () => {
  it("says naka-ready once, at load", () => {
    expect(sentAtLoad).toEqual([{ type: "naka-ready" }]);
  });

  it("reads the page's cookies once, at load", () => {
    expect(cookieReads).toBe(readsAtLoad);
    expect(readsAtLoad).toBe(1);
  });

  it("wires the front the cookie names, once", () => {
    expect(frontsAsked).toEqual(["ancien"]);
  });

  it("binds one runtime listener, one page listener, the URL poll and the sampler", () => {
    expect(runtimeListeners).toHaveLength(1);
    expect(
      pageListeners.filter((l) => l.type === "message").map((l) => l.capture),
    ).toEqual([undefined]);
    expect(intervals.map((i) => i.ms).sort()).toEqual([1000, 5000]);
  });

  it("listens to the owner's gestures on the window, in capture", () => {
    expect(
      pageListeners
        .filter((l) => l.type !== "message")
        .map((l) => [l.type, l.capture]),
    ).toEqual([
      ["click", true],
      ["pointerup", true],
      ["keydown", true],
    ]);
  });

  it("listens to the video's pause and play on the document, in capture", () => {
    expect(documentListeners.map((l) => [l.type, l.capture])).toEqual([
      ["pause", true],
      ["play", true],
    ]);
  });

  it("runs the worker's calls with the page's token, sent only to the Naka API", async () => {
    const before = requests.length;
    const call = ask({ type: "naka-call", call: "playlistIds" });
    expect(call.async).toBe(true);
    await settle();
    expect(call.answers).toEqual([{ ok: true, value: [1, 2] }]);
    const sent = requests.slice(before);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.url).toBe("https://naka.cx/api/v1/playlist/ids");
    const headers = sent[0]?.init.headers as Record<string, string>;
    expect(headers.authorization).toBe(`Bearer ${TOKEN}`);
  });

  it("answers the account id, never the e-mail", async () => {
    const call = ask({ type: "naka-account" });
    await settle();
    expect(call.answers).toEqual([{ ok: true, value: "77" }]);
  });

  it("ignores a call from another extension", async () => {
    const call = ask(
      { type: "naka-call", call: "playlistIds" },
      { id: "zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz" },
    );
    expect(call.async).toBe(false);
    await settle();
    expect(call.answers).toEqual([]);
  });

  it("samples the page's video for the player URL", async () => {
    const before = toWorker.length;
    player.video = { currentTime: 5990, duration: 6000, currentSrc: "blob:a" };
    for (const { ms, fn } of intervals) if (ms === 5000) fn();
    player.video = null;
    await settle();
    expect(toWorker.slice(before)).toEqual([
      { type: "finished", source: "threshold", progress: 0.99, contentId: 3 },
    ]);
  });

  it("relays a Ma liste change from its own window", async () => {
    const before = toWorker.length;
    const listener = pageListeners.find((l) => l.type === "message")
      ?.fn as PageListener;
    listener({
      source: page,
      origin: "https://naka.cx",
      data: { channel: "mynaka/1", kind: "playlist" },
    });
    listener({
      source: {},
      origin: "https://naka.cx",
      data: { channel: "mynaka/1", kind: "playlist" },
    });
    await settle();
    expect(toWorker.slice(before)).toEqual([{ type: "playlist-changed" }]);
  });

  it("lets a vu of a title not playing through only after a trusted click on the window", async () => {
    const before = toWorker.length;
    const onClick = pageListeners.find((l) => l.type === "click")?.fn as (
      event: unknown,
    ) => void;
    const onMessage = pageListeners.find((l) => l.type === "message")
      ?.fn as PageListener;
    const vu = (contentId: number) =>
      onMessage({
        source: page,
        origin: "https://naka.cx",
        data: { channel: "mynaka/1", kind: "watched", contentId },
      });
    vu(50);
    onClick({ type: "click", isTrusted: true });
    vu(51);
    onClick({ type: "click", isTrusted: false });
    vu(52);
    await settle();
    expect(toWorker.slice(before)).toEqual([
      { type: "finished", source: "explicit", progress: 1, contentId: 51 },
    ]);
  });

  it("asks the worker for the cards to rate when the URL poll finds the home page", async () => {
    const before = toWorker.length;
    vi.stubGlobal("location", { href: "https://naka.cx/" });
    for (const { ms, fn } of intervals) if (ms === 1000) fn();
    await settle();
    vi.stubGlobal("location", { href: PLAYER });
    for (const { ms, fn } of intervals) if (ms === 1000) fn();
    await settle();
    expect(toWorker.slice(before)).toEqual([
      { type: "rating-cards" },
      { type: "open-questions" },
    ]);
  });

  it("nothing it sent or answered holds the token or the e-mail", async () => {
    const all = ask({ type: "naka-call", call: "playlistIds" });
    await settle();
    const seen = strings([toWorker, all.answers]).join(" ");
    expect(seen).not.toContain(TOKEN);
    expect(seen).not.toContain(EMAIL);
    // The token goes to the Naka API in a request, the cookies go nowhere.
    const everything = strings([toWorker, all.answers, requests]).join(" ");
    expect(everything).not.toContain("COOKIE-MARKER-9a2c");
    expect(cookieReads).toBe(1);
  });
});
