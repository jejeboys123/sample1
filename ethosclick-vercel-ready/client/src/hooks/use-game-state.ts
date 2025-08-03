import { useState, useEffect, useCallback } from 'react';
import { GameState } from '@shared/schema';
import { 
  saveGameState, 
  loadGameState as loadLocalGameState, 
  getInitialGameState,
  checkLevelUp,
  checkAchievements,
  calculateUpgradeCost,
  UPGRADE_TYPES,
  CLICK_UPGRADES,
  ACHIEVEMENTS
} from '@/lib/game-utils';
import { toast } from '@/hooks/use-toast';
import { gameAudio } from '@/lib/audio-utils';

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = loadLocalGameState();
    return saved || getInitialGameState();
  });

  // Auto-save and passive income
  useEffect(() => {
    const interval = setInterval(() => {
      setGameState(prevState => {
        const newState = { ...prevState };
        
        // Generate passive income
        if (newState.cps > 0) {
          newState.score += newState.cps;
          newState.totalEarned += newState.cps;
        }
        
        // Check for level up
        if (checkLevelUp(newState)) {
          newState.level++;
          gameAudio.playLevelUpSound();
          toast({
            title: "Level Up!",
            description: `You reached level ${newState.level}!`,
          });
        }
        
        // Check achievements
        const newAchievements = checkAchievements(newState);
        if (newAchievements.length > 0) {
          newState.achievements = [...newState.achievements, ...newAchievements];
          newAchievements.forEach(achievementId => {
            const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
            if (achievement) {
              gameAudio.playAchievementSound();
              toast({
                title: "Achievement Unlocked!",
                description: achievement.name,
              });
            }
          });
        }
        
        // Auto-save
        saveGameState(newState);
        
        return newState;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleClick = useCallback((event: React.MouseEvent) => {
    setGameState(prevState => {
      const newState = { ...prevState };
      newState.score += newState.clickValue;
      newState.totalClicks++;
      newState.totalEarned += newState.clickValue;
      
      return newState;
    });
  }, []);

  const purchaseUpgrade = useCallback((upgradeId: string) => {
    setGameState(prevState => {
      const upgrade = UPGRADE_TYPES.find(u => u.id === upgradeId);
      if (!upgrade) return prevState;
      
      const owned = prevState.upgrades[upgradeId as keyof typeof prevState.upgrades];
      const cost = calculateUpgradeCost(upgrade.baseCost, owned);
      
      if (prevState.score >= cost) {
        const newState = { ...prevState };
        newState.score -= cost;
        newState.upgrades[upgradeId as keyof typeof newState.upgrades]++;
        newState.cps += upgrade.income;
        
        toast({
          title: "Upgrade Purchased!",
          description: `${upgrade.name} - Level ${owned + 1}`,
        });
        
        return newState;
      }
      
      return prevState;
    });
  }, []);

  const purchaseClickUpgrade = useCallback((upgradeId: string) => {
    setGameState(prevState => {
      const upgrade = CLICK_UPGRADES.find(u => u.id === upgradeId);
      if (!upgrade) return prevState;
      
      const alreadyOwned = prevState.clickUpgrades[upgradeId as keyof typeof prevState.clickUpgrades];
      
      if (!alreadyOwned && prevState.score >= upgrade.cost) {
        const newState = { ...prevState };
        newState.score -= upgrade.cost;
        newState.clickUpgrades[upgradeId as keyof typeof newState.clickUpgrades] = true;
        newState.clickValue *= upgrade.multiplier;
        
        toast({
          title: "Click Upgrade Purchased!",
          description: upgrade.name,
        });
        
        return newState;
      }
      
      return prevState;
    });
  }, []);

  const resetGame = useCallback(() => {
    const newState = getInitialGameState();
    setGameState(newState);
    saveGameState(newState);
    localStorage.removeItem('clickerGame');
    
    toast({
      title: "Game Reset",
      description: "Your progress has been reset.",
    });
  }, []);

  const manualSave = useCallback(() => {
    saveGameState(gameState);
    gameAudio.playSaveSound();
    toast({
      title: "Game Saved",
      description: "Your progress has been saved.",
    });
  }, [gameState]);

  const loadGameFromTwitter = useCallback((loadedState: GameState) => {
    setGameState(loadedState);
    saveGameState(loadedState);
    toast({
      title: "Game Loaded",
      description: "Progress successfully loaded from Twitter save.",
    });
  }, []);

  return {
    gameState,
    handleClick,
    purchaseUpgrade,
    purchaseClickUpgrade,
    resetGame,
    manualSave,
    loadGameFromTwitter
  };
}
