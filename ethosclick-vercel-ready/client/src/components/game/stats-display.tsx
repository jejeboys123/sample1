import { GameState } from '@shared/schema';
import { formatNumber, getLevelRequirement } from '@/lib/game-utils';

interface StatsDisplayProps {
  gameState: GameState;
}

export function StatsDisplay({ gameState }: StatsDisplayProps) {
  const levelRequirement = getLevelRequirement(gameState.level);
  const progress = (gameState.score % levelRequirement) / levelRequirement * 100;
  const currentProgress = gameState.score % levelRequirement;

  return (
    <div className="bg-slate-800/70 backdrop-blur-sm rounded-2xl p-8 text-center border border-slate-700/30">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Click to Earn Coins!</h2>
        <div className="flex justify-center items-center space-x-4 text-slate-400">
          <span>Level <span>{gameState.level}</span></span>
          <span>•</span>
          <span><span>{formatNumber(gameState.clickValue)}</span> per click</span>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>Progress to Level <span>{gameState.level + 1}</span></span>
          <span><span>{formatNumber(currentProgress)}</span> / <span>{formatNumber(levelRequirement)}</span></span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-blue-500 to-emerald-500 h-3 rounded-full transition-all duration-300" 
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}
