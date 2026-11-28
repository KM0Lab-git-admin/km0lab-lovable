import { describe, expect, it } from "vitest";
import { rendersShowcaseBadgeInHeader, shouldShowShowcaseBadge } from "@/lib/showcaseVisibility";

describe("showcase badge visibility", () => {
  it.each(["/", "/onboarding", "/how-it-works", "/postal-code", "/login", "/check-email"])(
    "hides the remembered showcase badge on entry route %s",
    pathname => expect(shouldShowShowcaseBadge(true, pathname)).toBe(false),
  );

  it.each(["/home", "/events", "/news", "/merchants", "/profile", "/points"])(
    "keeps the showcase badge inside the app on %s",
    pathname => expect(shouldShowShowcaseBadge(true, pathname)).toBe(true),
  );

  it("does not mark a real postal-code visit as showcase", () => {
    expect(shouldShowShowcaseBadge(false, "/home")).toBe(false);
  });

  it.each(["/home", "/home-registered"])(
    "lets the screen header paint the mark on %s",
    pathname => expect(rendersShowcaseBadgeInHeader(pathname)).toBe(true),
  );

  it.each(["/events", "/news", "/merchants", "/profile", "/points", "/rewards"])(
    "keeps the frame mark on interior route %s",
    pathname => expect(rendersShowcaseBadgeInHeader(pathname)).toBe(false),
  );
});