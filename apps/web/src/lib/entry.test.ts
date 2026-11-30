import { describe, expect, test } from "bun:test";

import { parseLinkResult, parseNext, redirectFor, stageOf } from "./entry";
import type { Session } from "./session";

const authed: Session = { status: "authenticated", user: { id: "u1" } };
const link = { solvedacId: 1, handle: "h", scopes: ["profile"] };

describe("stageOf", () => {
  test.each([
    [{ status: "setup_required" } as Session, null, "setup"],
    [{ status: "signed_out" } as Session, null, "login"],
    [authed, null, "onboarding"],
    [authed, link, "app"],
  ] as const)("%o with link %o is %s", (session, l, stage) => {
    expect(stageOf(session, l)).toBe(stage);
  });
});

describe("redirectFor", () => {
  test.each([
    ["setup", "/", "/setup"],
    ["setup", "/login", "/setup"],
    ["setup", "/setup", null],
    ["login", "/", "/login"],
    ["login", "/setup", "/login"],
    ["login", "/login", null],
    ["login", "/capture", "/login?next=%2Fcapture"],
    ["login", "/problems/1000", "/login?next=%2Fproblems%2F1000"],
    ["onboarding", "/", "/onboarding"],
    ["onboarding", "/login", "/onboarding"],
    ["onboarding", "/onboarding", null],
    ["app", "/", null],
    ["app", "/anything", null],
    ["app", "/setup", "/"],
    ["app", "/login", "/"],
    ["app", "/onboarding", "/"],
  ] as const)("stage %s at %s goes to %s", (stage, pathname, target) => {
    expect(redirectFor(stage, pathname)).toBe(target);
  });
});

describe("parseNext", () => {
  test("keeps same-site absolute paths and drops everything else", () => {
    expect(parseNext("/capture")).toBe("/capture");
    expect(parseNext("/problems/1000")).toBe("/problems/1000");
    expect(parseNext("//evil.example")).toBeUndefined();
    expect(parseNext("https://evil.example")).toBeUndefined();
    expect(parseNext("/\\evil.example")).toBeUndefined();
    expect(parseNext("/capture?x=1")).toBeUndefined();
    expect(parseNext("/capture#x")).toBeUndefined();
    expect(parseNext("")).toBeUndefined();
    expect(parseNext(undefined)).toBeUndefined();
    expect(parseNext(["/capture"])).toBeUndefined();
  });
});

describe("parseLinkResult", () => {
  test("accepts known results and drops anything else", () => {
    expect(parseLinkResult("denied")).toBe("denied");
    expect(parseLinkResult("nope")).toBeUndefined();
    expect(parseLinkResult(["denied"])).toBeUndefined();
    expect(parseLinkResult(undefined)).toBeUndefined();
  });
});
