import { useGameState } from '@/hooks/use-game-state';
import { ClickButton } from '@/components/game/click-button';
import { StatsDisplay } from '@/components/game/stats-display';
import { UpgradesPanel } from '@/components/game/upgrades-panel';
import { AchievementsPanel } from '@/components/game/achievements-panel';
import { GameControls } from '@/components/game/game-controls';
import { formatNumber } from '@/lib/game-utils';
import backgroundImage from '@assets/Screenshot_2025-08-02-01-04-41-150_com.android.chrome-edit_1754238263769.jpg';
import logoImage from '@assets/20250730031810_1754239001889.png';

export default function Home() {
  const {
    gameState,
    handleClick, 
    purchaseUpgrade,
    purchaseClickUpgrade,
    resetGame,
    manualSave,
    loadGameFromTwitter
  } = useGameState();

  return (
    <div 
      className="min-h-screen text-slate-100 relative"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Light overlay for better readability while keeping background visible */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]"></div>
      
      {/* Content wrapper */}
      <div className="relative z-10">
        {/* Header */}
        <header className="bg-slate-800/70 backdrop-blur-sm border-b border-slate-700/30 px-4 py-3 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <img 
                src={logoImage} 
                alt="EthOSClick Logo" 
                className="w-8 h-8 rounded-lg"
              />
              <h1 className="text-xl font-bold text-white">EthOSClick</h1>
            </div>
          
            {/* Stats Display */}
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">
                  {formatNumber(gameState.score)}
                </div>
                <div className="text-xs text-slate-400">Coins</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-emerald-400">
                  {formatNumber(gameState.cps)}
                </div>
                <div className="text-xs text-slate-400">Per Second</div>
              </div>
            </div>
            
            {/* Menu Button for mobile */}
            <button className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors">
              <i className="fas fa-bars"></i>
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6 p-4">
          {/* Main Game Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Click Button Section */}
            <StatsDisplay gameState={gameState} />
            <ClickButton 
              onClick={handleClick}
              clickValue={gameState.clickValue}
              level={gameState.level}
            />

            {/* Achievements Section */}
            <AchievementsPanel gameState={gameState} />
          </div>

          {/* Upgrades Sidebar */}
          <div className="space-y-6">
            <UpgradesPanel 
              gameState={gameState}
              onPurchaseUpgrade={purchaseUpgrade}
              onPurchaseClickUpgrade={purchaseClickUpgrade}
            />
            
            <GameControls 
              gameState={gameState}
              onSave={manualSave}
              onReset={resetGame}
              onLoadGame={loadGameFromTwitter}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
