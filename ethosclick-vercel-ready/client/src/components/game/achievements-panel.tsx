import { GameState } from '@shared/schema';
import { ACHIEVEMENTS } from '@/lib/game-utils';

interface AchievementsPanelProps {
  gameState: GameState;
}

export function AchievementsPanel({ gameState }: AchievementsPanelProps) {
  const unlockedCount = gameState.achievements.length;
  const totalCount = ACHIEVEMENTS.length;

  return (
    <div className="bg-slate-800/70 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/30">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white flex items-center">
          <i className="fas fa-trophy text-amber-400 mr-2"></i>
          Achievements
        </h3>
        <span className="text-sm text-slate-400">{unlockedCount}/{totalCount} unlocked</span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ACHIEVEMENTS.map((achievement) => {
          const isUnlocked = gameState.achievements.includes(achievement.id);
          
          return (
            <div
              key={achievement.id}
              className={`bg-slate-700 rounded-lg p-4 ${
                isUnlocked 
                  ? 'border-l-4 border-amber-400' 
                  : 'border-l-4 border-slate-600 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className={`font-semibold ${isUnlocked ? 'text-white' : 'text-slate-300'}`}>
                    {achievement.name}
                  </h4>
                  <p className="text-sm text-slate-400">{achievement.description}</p>
                </div>
                <i className={`${achievement.icon} text-xl ${
                  isUnlocked ? 'text-amber-400' : 'text-slate-500'
                }`}></i>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
