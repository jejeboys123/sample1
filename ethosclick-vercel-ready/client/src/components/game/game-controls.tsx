import { useState, useEffect } from 'react';
import { GameState } from '@shared/schema';
import { formatNumber, formatTime } from '@/lib/game-utils';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TwitterSaveModal } from './twitter-save-modal';
import { TwitterLoadModal } from './twitter-load-modal';
import logoImage from '@assets/20250730031810_1754239001889.png';
import { gameAudio } from '@/lib/audio-utils';

interface GameControlsProps {
  gameState: GameState;
  onSave: () => void;
  onReset: () => void;
  onLoadGame: (gameState: GameState) => void;
}

export function GameControls({ gameState, onSave, onReset, onLoadGame }: GameControlsProps) {
  const playTime = Math.floor((Date.now() - gameState.startTime) / 1000);
  const [showTwitterSave, setShowTwitterSave] = useState(false);
  const [showTwitterLoad, setShowTwitterLoad] = useState(false);
  const [currentTwitterHandle, setCurrentTwitterHandle] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);

  // Initialize music when component mounts and user has interacted
  useEffect(() => {
    if (musicEnabled) {
      const startMusic = async () => {
        console.log('Effect trying to start music...');
        await gameAudio.startBackgroundMusic();
      };
      
      // Try to start music immediately
      startMusic();
      
      // Also set up user interaction listeners for browsers that need it
      const handleClick = () => {
        console.log('User clicked, starting music...');
        startMusic();
        document.removeEventListener('click', handleClick, { once: true });
      };
      
      document.addEventListener('click', handleClick, { once: true });
    }
    
    return () => {
      gameAudio.stopBackgroundMusic();
    };
  }, [musicEnabled]);



  return (
    <div className="bg-slate-800/70 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/30">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center">
        <i className="fas fa-cog text-slate-400 mr-2"></i>
        Game Controls
      </h3>
      
      <div className="space-y-3">
        <Button 
          onClick={() => {
            gameAudio.playSaveSound();
            onSave();
          }}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          <i className="fas fa-save"></i>
          <span>Local Save</span>
        </Button>
        
        {/* Twitter Save/Load Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button 
            onClick={() => setShowTwitterSave(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
            <span>Save</span>
          </Button>
          <Button 
            onClick={() => setShowTwitterLoad(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Load</span>
          </Button>
        </div>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2">
              <i className="fas fa-redo"></i>
              <span>Reset Game</span>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-slate-800/80 backdrop-blur-md border-slate-700/50">
            <AlertDialogHeader>
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-exclamation-triangle text-white text-2xl"></i>
              </div>
              <AlertDialogTitle className="text-xl font-bold text-white text-center">
                Reset Game?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-slate-400 text-center">
                This will permanently delete all your progress. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex space-x-4">
              <AlertDialogCancel className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-lg transition-colors">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={onReset}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                Reset
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        
        {/* Audio Controls */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => {
              const newSoundState = !soundEnabled;
              setSoundEnabled(newSoundState);
              gameAudio.setEnabled(newSoundState);
            }}
            className={`${soundEnabled ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-600 hover:bg-gray-700'} text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2`}
          >
            <i className={`fas ${soundEnabled ? 'fa-volume-up' : 'fa-volume-mute'}`}></i>
            <span>SFX</span>
          </Button>
          
          <Button
            onClick={async () => {
              const newMusicState = !musicEnabled;
              console.log('Music button clicked, new state:', newMusicState);
              setMusicEnabled(newMusicState);
              if (newMusicState) {
                console.log('Manually starting music...');
                await gameAudio.startBackgroundMusic();
              } else {
                console.log('Manually stopping music...');
                gameAudio.stopBackgroundMusic();
              }
            }}
            className={`${musicEnabled ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-600 hover:bg-gray-700'} text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2`}
          >
            <i className={`fas ${musicEnabled ? 'fa-volume-down' : 'fa-volume-mute'}`}></i>
            <span>Ambient</span>
          </Button>
        </div>
        
        {/* Game Stats */}
        <div className="mt-4 pt-4 border-t border-slate-700">
          <h4 className="font-semibold text-white mb-2">Statistics</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Total Clicks:</span>
              <span>{formatNumber(gameState.totalClicks)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Play Time:</span>
              <span>{formatTime(playTime)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Coins Earned:</span>
              <span>{formatNumber(gameState.totalEarned)}</span>
            </div>
            {currentTwitterHandle && (
              <div className="flex justify-between text-blue-400">
                <span>Twitter:</span>
                <span>@{currentTwitterHandle}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Twitter Save Modal */}
      <TwitterSaveModal
        isOpen={showTwitterSave}
        onClose={() => setShowTwitterSave(false)}
        gameState={gameState}
        onSaveSuccess={(handle) => setCurrentTwitterHandle(handle)}
      />

      {/* Twitter Load Modal */}
      <TwitterLoadModal
        isOpen={showTwitterLoad}
        onClose={() => setShowTwitterLoad(false)}
        onLoadSuccess={(loadedState, handle) => {
          onLoadGame(loadedState);
          setCurrentTwitterHandle(handle);
        }}
      />
    </div>
  );
}
