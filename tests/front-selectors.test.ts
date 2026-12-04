import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");
const UI = "src/content/ui/";
const NOUVEAU = /\bnh-[a-z]/;
const ANCIEN = /\b(?:dcf|dca|dcc|dc)-[a-z]|\.discover-page/;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

// One pass: a string or template literal is matched first and kept whole, so a `/*` or `//` inside one
// (`"https://naka.cx/*"`) never starts a comment; a comment is matched where it starts and dropped.
const TOKEN =
  /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;

function withoutComments(source: string): string {
  return source.replace(
    TOKEN,
    (_all, literal: string | undefined) => literal ?? "",
  );
}

const sources = walk(join(ROOT, "src"))
  .filter((p) => p.endsWith(".ts"))
  .map((p) => ({
    path: relative(ROOT, p),
    code: withoutComments(readFileSync(p, "utf8")),
  }));

function pathsMatching(test: (code: string) => boolean): string[] {
  return sources
    .filter((s) => test(s.code))
    .map((s) => s.path)
    .sort();
}

const SPECIFIER =
  /\b(?:import|export)\b[^"'`;]*?\bfrom\s*["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)|\bimport\s*["']([^"']+)["']/g;

function specifiersOf(code: string): string[] {
  return [...code.matchAll(SPECIFIER)].map((m) => m[1] ?? m[2] ?? m[3] ?? "");
}

function importers(ends: (spec: string) => boolean): string[] {
  return pathsMatching((code) => specifiersOf(code).some(ends));
}

describe("comment stripping", () => {
  it("keeps string and template literals whole and drops comments", () => {
    const code = [
      'const a = "https://naka.cx/*"; // gone nh-x',
      "const b = 'it//s'; /* gone nh-y */",
      "const c = `x /* // y`;",
    ].join("\n");
    const out = withoutComments(code);
    expect(out).toContain('"https://naka.cx/*"');
    expect(out).toContain("'it//s'");
    expect(out).toContain("`x /* // y`");
    expect(out).not.toContain("gone");
  });
});

describe("front selectors", () => {
  it("only the new front's files name its classes", () => {
    expect(pathsMatching((c) => NOUVEAU.test(c))).toEqual([
      `${UI}front-dom-nouveau.ts`,
      `${UI}home-row-dom.ts`,
    ]);
  });

  it("only the classic front's files name its classes", () => {
    expect(pathsMatching((c) => ANCIEN.test(c))).toEqual([
      `${UI}front-dom-ancien.ts`,
      `${UI}home-row-dom-ancien.ts`,
    ]);
  });

  it("only front-dom imports a front's file", () => {
    const front = (s: string) => /\/front-dom-(?:ancien|nouveau)$/.test(s);
    expect(importers(front)).toEqual([`${UI}front-dom.ts`]);
    expect(importers((s) => /\/home-row-dom-ancien$/.test(s))).toEqual([
      `${UI}front-dom-ancien.ts`,
    ]);
    expect(importers((s) => /\/home-row-dom$/.test(s))).toEqual([
      `${UI}front-dom-nouveau.ts`,
    ]);
  });
});
