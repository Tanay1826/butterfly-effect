import type { AchievementDefinition, AchievementId } from './apiTypes';

export const ACHIEVEMENT_DEFINITIONS: readonly AchievementDefinition[] = [
  {
    id: 'FIRST_FLUTTER',
    name: 'First Flutter',
    description: 'Complete your first official daily challenge.',
    tier: 'bronze',
  },
  {
    id: 'GREEN_GUARDIAN',
    name: 'Green Guardian',
    description: 'Plant 10 trees across official daily challenges.',
    tier: 'bronze',
  },
  {
    id: 'POLLINATOR_PROTECTOR',
    name: 'Pollinator Protector',
    description: 'Activate 10 previously inactive bee habitats.',
    tier: 'silver',
  },
  {
    id: 'WATER_KEEPER',
    name: 'Water Keeper',
    description: 'Restore 10 rivers on dry land.',
    tier: 'silver',
  },
  {
    id: 'NATURES_ALLY',
    name: "Nature's Ally",
    description: 'Successfully complete 7 daily challenges.',
    tier: 'silver',
  },
  {
    id: 'MASTER_OF_BALANCE',
    name: 'Master of Balance',
    description: 'Achieve all three daily targets in 2 or fewer moves.',
    tier: 'gold',
  },
  {
    id: 'ECOSYSTEM_RESTORER',
    name: 'Ecosystem Restorer',
    description: 'Achieve all three daily environmental targets.',
    tier: 'bronze',
  },
  {
    id: 'PERFECT_BUTTERFLY_EFFECT',
    name: 'Perfect Butterfly Effect',
    description: 'Achieve an overall environmental score of 100.',
    tier: 'gold',
  },
  {
    id: 'DAILY_CHAMPION',
    name: 'Daily Champion',
    description: 'Finish 1st on a finalized daily leaderboard.',
    tier: 'gold',
  },
  {
    id: 'GOLDEN_BUTTERFLY',
    name: 'Golden Butterfly',
    description: 'Finish 1st on three different finalized daily leaderboards.',
    tier: 'gold',
  },
  {
    id: 'NATURES_ELITE',
    name: "Nature's Elite",
    description: 'Finish in the top 3 on a finalized daily leaderboard.',
    tier: 'silver',
  },
  {
    id: 'TOP_TEN_GUARDIAN',
    name: 'Top Ten Guardian',
    description: 'Finish in the top 10 on a finalized daily leaderboard.',
    tier: 'bronze',
  },
  {
    id: 'COMMUNITY_HERO',
    name: 'Community Hero',
    description: 'Contribute to a completed Community Forest goal.',
    tier: 'gold',
  },
];

export const ACHIEVEMENT_MAP: Record<AchievementId, AchievementDefinition> =
  Object.fromEntries(
    ACHIEVEMENT_DEFINITIONS.map((def) => [def.id, def])
  ) as Record<AchievementId, AchievementDefinition>;
