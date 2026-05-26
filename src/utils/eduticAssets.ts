// Centralized asset map for EduTic.
// All paths are public-folder URLs; originals live in /public/assets/edutic-art/
// (mirrored from /dist/assets/edutic-art/). NEVER modify original files.

export const eduticAssets = {
  // Backgrounds
  loginBackground: "/assets/edutic-art/login-sky-islands-bg.png",
  homeBackground: "/assets/edutic-art/sky-soft-bg.png",
  missionsBackground: "/assets/edutic-art/missions-map-bg.png",
  worldLevelsBackground: "/assets/edutic-art/world-levels-bg.png",
  gameplayBackground: "/assets/edutic-art/gameplay-bg.png",

  // Mascots — male (teal).
  // The wave/jump/proud/laptop original PNGs ship with a baked-in white background.
  // We use processed COPIES that have the white converted to alpha. Originals are
  // untouched in /assets/edutic-art/mascot/. Natural pose already has true alpha.
  mascotMaleNatural: "/assets/edutic-art/mascot/mascot-natural.png",
  mascotMaleWave: "/assets/edutic-art/processed/mascot/mascot-wave.png",
  mascotMaleJump: "/assets/edutic-art/processed/mascot/mascot-jump.png",
  mascotMaleProud: "/assets/edutic-art/processed/mascot/mascot-proud.png",
  mascotMaleLaptop: "/assets/edutic-art/processed/mascot/mascot-laptop.png",

  // Mascots — female (mint/lilac with wings). All transparent.
  mascotFemaleNatural: "/assets/edutic-art/mascot/mascot-women-natural.png",
  mascotFemaleWave: "/assets/edutic-art/mascot/mascot-women-wave.png",
  mascotFemaleJump: "/assets/edutic-art/mascot/mascot-women-jump.png",
  mascotFemaleProud: "/assets/edutic-art/mascot/mascot-women-proud.png",
  mascotFemaleLaptop: "/assets/edutic-art/mascot/mascot-women-laptop.png",

  // World thumbnails for the Home Worlds page.
  // The originals (worlds-island{1..4}.png) ship without alpha (they have a baked-in
  // light-gray checker background). We use processed COPIES with the checker
  // converted to alpha. Originals are untouched in /assets/edutic-art/.
  worldsIsland1: "/assets/edutic-art/processed/worlds-island1.png", // Crystal / code
  worldsIsland2: "/assets/edutic-art/processed/worlds-island2.png", // Lab / microscope
  worldsIsland3: "/assets/edutic-art/processed/worlds-island3.png", // Cherry tree / books
  worldsIsland4: "/assets/edutic-art/processed/worlds-island4.png", // Library / globe

  // Full-scene island backgrounds for each world detail page.
  island1: "/assets/edutic-art/island1.png",
  island2: "/assets/edutic-art/island2.png",
  island3: "/assets/edutic-art/island3.png",
  island4: "/assets/edutic-art/island4.png",

  // Rewards & keys
  rewardMedal: "/assets/edutic-art/ui/reward-medal.png",
  rewardShield: "/assets/edutic-art/ui/reward-shield.png",
  rewardKey: "/assets/edutic-art/ui/reward-key.png",
  rewardBackpack: "/assets/edutic-art/ui/reward-backpack.png",
  rewardChest: "/assets/edutic-art/ui/reward-chest.png",
  keyA: "/assets/edutic-art/ui/key-a.png",
  keyS: "/assets/edutic-art/ui/key-s.png",
  keySpace: "/assets/edutic-art/ui/key-space.png",
} as const;

export type EduticAssetKey = keyof typeof eduticAssets;

// True for assets with a real alpha channel; false for PNGs with a baked-in white background
// (those use mix-blend-mode: multiply via MascotImage to drop the white).
export const eduticAssetIsTransparent: Partial<Record<EduticAssetKey, boolean>> = {
  mascotMaleNatural: true,
  mascotMaleWave: false,
  mascotMaleJump: false,
  mascotMaleProud: false,
  mascotMaleLaptop: false,
  mascotFemaleNatural: true,
  mascotFemaleWave: true,
  mascotFemaleJump: true,
  mascotFemaleProud: true,
  mascotFemaleLaptop: true,
  worldsIsland1: true,
  worldsIsland2: true,
  worldsIsland3: true,
  worldsIsland4: true,
};
