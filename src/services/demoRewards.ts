import { DEMO_EXCLUDED_REWARD_TITLE } from "@/data/demo";
import { getMockRewards } from "@/data/rewards";
import type { Lang } from "@/lib/i18n";
import type { ApiReward } from "@/services/rewardsApi";

/**
 * Demo catalogue: the town's live rewards without the excluded ones, or the example
 * catalogue when the town has none, so the demo always has rewards to show.
 */
export function toDemoRewards(rewards: ApiReward[], lang: Lang): ApiReward[] {
  const shown = rewards.filter(reward => !DEMO_EXCLUDED_REWARD_TITLE.test(reward.title));
  return shown.length > 0 ? shown : getMockRewards(lang).map(reward => ({ ...reward, imageUrl: reward.imageUrl ?? null }));
}
