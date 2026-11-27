import { describe, expect, it } from "vitest";
import { getFriendProgress } from "@/lib/inviteProgress";

describe("rewarded friend progress", () => {
  it("shows X of N while below the limit", () => {
    expect(getFriendProgress({ personsRegistered: 1, friendLimit: 3 })).toEqual({ count: 1, limit: 3, rewarding: true, reached: false });
  });
  it("is reached when X equals N", () => {
    expect(getFriendProgress({ personsRegistered: 1, friendLimit: 1 }).reached).toBe(true);
  });
  it("never shows more rewarded friends than the limit", () => {
    expect(getFriendProgress({ personsRegistered: 5, friendLimit: 3 }).count).toBe(3);
  });
  it("does not reward with a limit of 0", () => {
    expect(getFriendProgress({ personsRegistered: 2, friendLimit: 0 })).toEqual({ count: 0, limit: 0, rewarding: false, reached: false });
  });
});
