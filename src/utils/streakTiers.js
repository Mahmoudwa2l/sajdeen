/**
 * Streak tier system — upgrades every 30 days.
 * Returns visual config for both the badge and the modal hero.
 */

export const getStreakTier = (streak) => {
  if (streak === 0) return {
    level: 0,
    icon: 'fire',
    iconFamily: 'MaterialCommunityIcons',
    color: '#888888',
    gradient: ['#1A1A1A', '#2A2A2A', '#333333'],
    heatColor: '#888888',
    labelKey: 'tier0_label',
    motivKey: 'tier0_motiv',
    countToNext: 30,
  };

  if (streak < 30) return {
    level: 1,
    icon: 'fire',
    iconFamily: 'MaterialCommunityIcons',
    color: '#FF6B35',
    gradient: ['#3D1700', '#8B3A00', '#C05A00'],
    heatColor: '#FF6B35',
    labelKey: 'tier1_label',
    motivKey: 'tier1_motiv',
    countToNext: 30 - streak,
  };

  if (streak < 60) return {
    level: 2,
    icon: 'star-shooting',
    iconFamily: 'MaterialCommunityIcons',
    color: '#FFD700',
    gradient: ['#2C1F00', '#6B4D00', '#BF8F00'],
    heatColor: '#FFD700',
    labelKey: 'tier2_label',
    motivKey: 'tier2_motiv',
    countToNext: 60 - streak,
  };

  if (streak < 90) return {
    level: 3,
    icon: 'diamond-stone',
    iconFamily: 'MaterialCommunityIcons',
    color: '#4FC3F7',
    gradient: ['#001A2E', '#003D6B', '#005FA3'],
    heatColor: '#4FC3F7',
    labelKey: 'tier3_label',
    motivKey: 'tier3_motiv',
    countToNext: 90 - streak,
  };

  if (streak < 120) return {
    level: 4,
    icon: 'leaf-circle',
    iconFamily: 'MaterialCommunityIcons',
    color: '#50C878',
    gradient: ['#001A0A', '#004A1E', '#006B2C'],
    heatColor: '#50C878',
    labelKey: 'tier4_label',
    motivKey: 'tier4_motiv',
    countToNext: 120 - streak,
  };

  if (streak < 150) return {
    level: 5,
    icon: 'crown-circle',
    iconFamily: 'MaterialCommunityIcons',
    color: '#9B59B6',
    gradient: ['#1A0030', '#3D006B', '#5C00A3'],
    heatColor: '#9B59B6',
    labelKey: 'tier5_label',
    motivKey: 'tier5_motiv',
    countToNext: 150 - streak,
  };

  if (streak < 180) return {
    level: 6,
    icon: 'weather-night-partly-cloudy',
    iconFamily: 'MaterialCommunityIcons',
    color: '#E040FB',
    gradient: ['#1A0030', '#4A0060', '#7B0099'],
    heatColor: '#E040FB',
    labelKey: 'tier6_label',
    motivKey: 'tier6_motiv',
    countToNext: 180 - streak,
  };

  return {
    level: 7,
    icon: 'trophy-award',
    iconFamily: 'MaterialCommunityIcons',
    color: '#FFD700',
    gradient: ['#1A1000', '#4A3000', '#8B6000'],
    heatColor: '#FFD700',
    labelKey: 'tier7_label',
    motivKey: 'tier7_motiv',
    countToNext: 0,
  };
};

/** Returns 3-5 milestone labels for progress display */
export const MILESTONES = [
  { days: 30,  icon: 'star-shooting',               color: '#FFD700', labelEn: '30 — Gold',      labelAr: '٣٠ — ذهبي' },
  { days: 60,  icon: 'diamond-stone',               color: '#4FC3F7', labelEn: '60 — Sapphire',  labelAr: '٦٠ — ياقوت' },
  { days: 90,  icon: 'leaf-circle',                 color: '#50C878', labelEn: '90 — Emerald',   labelAr: '٩٠ — زمرد' },
  { days: 120, icon: 'crown-circle',                color: '#9B59B6', labelEn: '120 — Amethyst', labelAr: '١٢٠ — جمشت' },
  { days: 150, icon: 'weather-night-partly-cloudy', color: '#E040FB', labelEn: '150 — Celestial',labelAr: '١٥٠ — سماوي' },
  { days: 180, icon: 'trophy-award',                color: '#FFD700', labelEn: '180 — Legendary',labelAr: '١٨٠ — أسطوري' },
];
