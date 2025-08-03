import { GameState } from '@shared/schema';
import { formatNumber, calculateUpgradeCost, UPGRADE_TYPES, CLICK_UPGRADES } from '@/lib/game-utils';
import { Button } from '@/components/ui/button';

interface UpgradesPanelProps {
  gameState: GameState;
  onPurchaseUpgrade: (upgradeId: string) => void;
  onPurchaseClickUpgrade: (upgradeId: string) => void;
}

export function UpgradesPanel({ gameState, onPurchaseUpgrade, onPurchaseClickUpgrade }: UpgradesPanelProps) {
  return (
    <div className="space-y-6">
      {/* Auto Clickers */}
      <div className="bg-slate-800/70 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white flex items-center">
            <i className="fas fa-robot text-emerald-400 mr-2"></i>
            Auto Clickers
          </h3>
          <div className="text-sm text-slate-400">Passive Income</div>
        </div>
        
        <div className="space-y-3">
          {UPGRADE_TYPES.map((upgrade) => {
            const owned = gameState.upgrades[upgrade.id as keyof typeof gameState.upgrades];
            const cost = calculateUpgradeCost(upgrade.baseCost, owned);
            const canAfford = gameState.score >= cost;
            
            return (
              <button
                key={upgrade.id}
                onClick={() => onPurchaseUpgrade(upgrade.id)}
                disabled={!canAfford}
                className={`w-full bg-slate-700 rounded-lg p-4 hover:bg-slate-650 transition-colors cursor-pointer ${
                  canAfford ? 'opacity-100' : 'opacity-60'
                } ${canAfford ? 'shadow-[0_0_15px_rgba(16,185,129,0.3)]' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 bg-${upgrade.color}-500 rounded-lg flex items-center justify-center`}>
                      <i className={`${upgrade.icon} text-white`}></i>
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold text-white">{upgrade.name}</h4>
                      <p className="text-sm text-slate-400">{upgrade.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${canAfford ? 'text-amber-400' : 'text-slate-400'}`}>
                      {formatNumber(cost)}
                    </div>
                    <div className="text-xs text-slate-400">Owned: {owned}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Click Upgrades */}
      <div className="bg-slate-800/70 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-white flex items-center">
            <i className="fas fa-hand-pointer text-blue-400 mr-2"></i>
            Click Upgrades
          </h3>
          <div className="text-sm text-slate-400">Boost Power</div>
        </div>
        
        <div className="space-y-3">
          {CLICK_UPGRADES.map((upgrade) => {
            const owned = gameState.clickUpgrades[upgrade.id as keyof typeof gameState.clickUpgrades];
            const canAfford = gameState.score >= upgrade.cost && !owned;
            
            if (owned) {
              return (
                <div
                  key={upgrade.id}
                  className="w-full bg-slate-700 rounded-lg p-4 border-l-4 border-emerald-400"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 bg-${upgrade.color}-500 rounded-lg flex items-center justify-center`}>
                        <i className={`${upgrade.icon} text-white`}></i>
                      </div>
                      <div className="text-left">
                        <h4 className="font-semibold text-white">{upgrade.name}</h4>
                        <p className="text-sm text-slate-400">{upgrade.description}</p>
                      </div>
                    </div>
                    <div className="text-emerald-400 font-bold">OWNED</div>
                  </div>
                </div>
              );
            }
            
            return (
              <button
                key={upgrade.id}
                onClick={() => onPurchaseClickUpgrade(upgrade.id)}
                disabled={!canAfford}
                className={`w-full bg-slate-700 rounded-lg p-4 hover:bg-slate-650 transition-colors cursor-pointer ${
                  canAfford ? 'opacity-100' : 'opacity-60'
                } ${canAfford ? 'shadow-[0_0_15px_rgba(16,185,129,0.3)]' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 bg-${upgrade.color}-500 rounded-lg flex items-center justify-center`}>
                      <i className={`${upgrade.icon} text-white`}></i>
                    </div>
                    <div className="text-left">
                      <h4 className={`font-semibold ${canAfford ? 'text-white' : 'text-slate-300'}`}>
                        {upgrade.name}
                      </h4>
                      <p className="text-sm text-slate-400">{upgrade.description}</p>
                    </div>
                  </div>
                  <div className={`font-bold ${canAfford ? 'text-amber-400' : 'text-slate-400'}`}>
                    {formatNumber(upgrade.cost)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
