
export type Mode = 'adventure' | 'classic' | 'daily';

export type Screen =
  | 'home'
  | 'levels'
  | 'game'
  | 'shop'
  | 'stats'
  | 'settings'
  | 'daily';

export type Cell = {
  x: number;
  y: number;
};

export type Block = {
  id: number;
  color: number;
  cells: Cell[];
  x: number;
  y: number;
};

export type Gate = {
  side: 'top' | 'right' | 'bottom' | 'left';
  color: number;
  size: number;
  slot: number;
};

export type Board = {
  cols: number;
  rows: number;
  blocks: Block[];
  gates: Gate[];
  time: number;
  title: string;
};

export type SaveData = {
  coins: number;
  level: number;
  stars: Record<number, number>;
  highScore: number;
  bestCombo: number;
  mostBlocks: number;
  classicGames: number;
  totalClears: number;
  dailyClaim: string;
  dailyStreak: number;
  lastLogin: string;
  sound: boolean;
  music: boolean;
  haptic: boolean;
  language: 'en' | 'id';
  removeAds: boolean;
  rewardedToday: number;
  rewardedDate: string;
  achievements: string[];
};
