import { beforeEach, describe, expect, it } from "vitest";
import { getChallenge, markChallengeBusinessInvited, markChallengeFriendInvited, parseChallengeState, parseChallengeVariant } from "@/services/challenge";
import { useChallengeStore } from "@/stores/useChallengeStore";
import type { Challenge, ChallengeStepId } from "@/types/challenge";

const status = (challenge: Challenge, id: ChallengeStepId) => challenge.steps.find(step => step.id === id)?.status;

describe("town challenge service", () => {
  beforeEach(() => useChallengeStore.setState({ friendInvited: false, businessInvited: false }));

  it("has five steps worth 650 points and 25 of 25 T-shirts", async () => {
    const challenge = await getChallenge("default", true);
    expect(challenge.steps.map(step => step.points)).toEqual([50, 50, 50, 300, 200]);
    expect(challenge.maxPoints).toBe(650);
    expect([challenge.shirtsLeft, challenge.shirtsTotal]).toEqual([25, 25]);
    expect(status(challenge, "register")).toBe("done");
  });

  it("sharing with a friend only invites; the step is done when the friend signs up", async () => {
    expect(status(await getChallenge("default", true), "friend")).toBe("pending");
    markChallengeFriendInvited();
    expect(status(await getChallenge("default", true), "friend")).toBe("invited");
    expect(status(await getChallenge("friend-pending", true), "friend")).toBe("invited");
    expect(status(await getChallenge("friend-registered", true), "friend")).toBe("done");
  });

  it("inviting a business is done once shared", async () => {
    markChallengeBusinessInvited();
    markChallengeBusinessInvited();
    const challenge = await getChallenge("default", true);
    expect(status(challenge, "business")).toBe("done");
    expect(challenge.doneCount).toBe(2);
  });

  it("running out of T-shirts hides and locks nothing", async () => {
    const challenge = await getChallenge("shirts-out", true);
    expect(challenge.shirtsLeft).toBe(0);
    expect(challenge.steps).toHaveLength(5);
    expect(challenge.steps.some(step => step.locked)).toBe(false);
    expect(challenge.maxPoints).toBe(650);
  });

  it("without an account steps 2 to 5 are locked", async () => {
    const challenge = await getChallenge("guest", false);
    expect(challenge.steps.filter(step => step.locked).map(step => step.order)).toEqual([2, 3, 4, 5]);
    expect(challenge.doneCount).toBe(0);
  });

  it("parses the preview parameters", async () => {
    expect(parseChallengeState("all-done")).toBe("all-done");
    expect(parseChallengeState("nope")).toBe("default");
    expect([parseChallengeVariant(null), parseChallengeVariant("a")]).toEqual(["b", "a"]);
    expect((await getChallenge("all-done", true)).doneCount).toBe(5);
    await expect(getChallenge("error", true)).rejects.toThrow();
  });
});
