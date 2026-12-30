import { describe, expect, it } from "vitest";
import { toDemoRewards } from "@/services/demoRewards";
import type { ApiReward } from "@/services/rewardsApi";

const reward = (id: string, title: string): ApiReward => ({ id, title, description: "", category: "merchandising", status: "active", scope: "", kind: "product", costPoints: 100, valueLabel: "", stock: null, imageUrl: null });

describe("demo rewards", () => {
  it("drops the KM0 LAB T-shirt from a town's live catalogue", () => {
    expect(toDemoRewards([reward("a", "Samarreta KM0 LAB"), reward("b", "Gorra KM0 LAB"), reward("c", "Camiseta KM0 LAB")], "ca").map(item => item.id)).toEqual(["b"]);
  });

  it("always shows rewards: an empty town gets the example catalogue, without the T-shirt", () => {
    for (const lang of ["ca", "es", "en"] as const) {
      const rewards = toDemoRewards([], lang);
      expect(rewards.length).toBeGreaterThan(0);
      expect(rewards.some(item => /samarreta|camiseta|t-shirt/i.test(item.title))).toBe(false);
    }
  });
});
