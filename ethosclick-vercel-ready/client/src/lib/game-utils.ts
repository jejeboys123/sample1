import { GameState, UpgradeType, ClickUpgradeType, Achievement } from "@shared/schema";

export function formatNumber(num: number): string {
  if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return Math.floor(num).toLocaleString();
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
}

export function calculateUpgradeCost(baseCost: number, owned: number): number {
  return Math.floor(baseCost * Math.pow(1.15, owned));
}

export function getLevelRequirement(level: number): number {
  return Math.pow(level, 2) * 100;
}

export function checkLevelUp(state: GameState): boolean {
  const requirement = getLevelRequirement(state.level);
  return state.score >= requirement;
}

export const UPGRADE_TYPES: UpgradeType[] = [
  {
    id: 'cursor',
    name: 'Cursor',
    description: '+1 CPS',
    baseCost: 15,
    income: 1,
    icon: 'fas fa-mouse-pointer',
    color: 'emerald'
  },
  {
    id: 'grandma',
    name: 'Helper',
    description: '+5 CPS',
    baseCost: 100,
    income: 5,
    icon: 'fas fa-user',
    color: 'purple'
  },
  {
    id: 'factory',
    name: 'Factory',
    description: '+25 CPS',
    baseCost: 1000,
    income: 25,
    icon: 'fas fa-industry',
    color: 'red'
  }
];

export const CLICK_UPGRADES: ClickUpgradeType[] = [
  {
    id: 'doubleClick',
    name: 'Double Click',
    description: '2x click power',
    cost: 50,
    multiplier: 2,
    icon: 'fas fa-plus',
    color: 'blue'
  },
  {
    id: 'goldenTouch',
    name: 'Golden Touch',
    description: '5x click power',
    cost: 500,
    multiplier: 5,
    icon: 'fas fa-star',
    color: 'yellow'
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'firstClick',
    name: 'First Click',
    description: 'Make your first click',
    icon: 'fas fa-mouse-pointer',
    unlocked: false,
    condition: (state) => state.totalClicks >= 1
  },
  {
    id: 'centuryClub',
    name: 'Century Club',
    description: 'Reach 100 coins',
    icon: 'fas fa-coins',
    unlocked: false,
    condition: (state) => state.totalEarned >= 100
  },
  {
    id: 'millionaire',
    name: 'Millionaire', 
    description: 'Reach 1,000,000 coins',
    icon: 'fas fa-gem',
    unlocked: false,
    condition: (state) => state.totalEarned >= 1000000
  },
  {
    id: 'speedDemon',
    name: 'Speed Demon',
    description: 'Reach 100 CPS',
    icon: 'fas fa-tachometer-alt',
    unlocked: false,
    condition: (state) => state.cps >= 100
  },
  {
    id: 'clickMaster',
    name: 'Click Master',
    description: 'Make 1000 clicks',
    icon: 'fas fa-hand-pointer',
    unlocked: false,
    condition: (state) => state.totalClicks >= 1000
  },
  {
    id: 'levelTen',
    name: 'Level 10',
    description: 'Reach level 10',
    icon: 'fas fa-trophy',
    unlocked: false,
    condition: (state) => state.level >= 10
  }
];

export function checkAchievements(state: GameState): string[] {
  const newAchievements: string[] = [];
  
  ACHIEVEMENTS.forEach(achievement => {
    if (!state.achievements.includes(achievement.id) && achievement.condition(state)) {
      newAchievements.push(achievement.id);
    }
  });
  
  return newAchievements;
}

export function saveGameState(state: GameState): void {
  localStorage.setItem('clickerGame', JSON.stringify(state));
}

export function loadGameState(): GameState | null {
  const saved = localStorage.getItem('clickerGame');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse saved game:', e);
      return null;
    }
  }
  return null;
}

export function getInitialGameState(): GameState {
  return {
    score: 0,
    clickValue: 1,
    cps: 0,
    level: 1,
    totalClicks: 0,
    totalEarned: 0,
    startTime: Date.now(),
    upgrades: {
      cursor: 0,
      grandma: 0,
      factory: 0
    },
    clickUpgrades: {
      doubleClick: false,
      goldenTouch: false
    },
    achievements: []
  };
}
