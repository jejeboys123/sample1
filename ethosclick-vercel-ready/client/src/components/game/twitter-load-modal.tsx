import { useState } from 'react';
import { GameState } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface TwitterLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadSuccess: (gameState: GameState, twitterHandle: string) => void;
}

export function TwitterLoadModal({ isOpen, onClose, onLoadSuccess }: TwitterLoadModalProps) {
  const [twitterHandle, setTwitterHandle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [foundSave, setFoundSave] = useState<any>(null);

  const handleSearch = async () => {
    if (!twitterHandle.trim()) {
      toast({
        title: "Error",
        description: "Please enter Twitter account name",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const normalizedHandle = twitterHandle.replace('@', '').toLowerCase();
      
      // Get Twitter account
      const account = await apiRequest(`/api/twitter-account/${normalizedHandle}`, 'GET');
      
      // Load game save
      const gameSave = await apiRequest(`/api/game-save/${(account as any).id}`, 'GET');
      
      setFoundSave({
        account,
        gameSave,
        gameState: JSON.parse((gameSave as any).gameData)
      });
      
    } catch (error) {
      console.error('Load error:', error);
      toast({
        title: "Save Not Found",
        description: `No save data found for @${twitterHandle.replace('@', '')}`,
        variant: "destructive",
      });
      setFoundSave(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoad = () => {
    if (foundSave) {
      onLoadSuccess(foundSave.gameState, foundSave.account.twitterHandle);
      toast({
        title: "Game Loaded!",
        description: `Progress for @${foundSave.account.twitterHandle} successfully loaded`,
      });
      onClose();
      setFoundSave(null);
      setTwitterHandle('');
    }
  };

  const handleClose = () => {
    onClose();
    setFoundSave(null);
    setTwitterHandle('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-slate-800/80 backdrop-blur-md border-slate-700/50 max-w-md">
        <DialogHeader>
          <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <DialogTitle className="text-xl font-bold text-white text-center">
            Load from Twitter
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-center">
            Enter Twitter account name to load saved progress
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="load-twitter-handle" className="text-white">
              Twitter Account Name
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">@</span>
              <Input
                id="load-twitter-handle"
                placeholder="username"
                value={twitterHandle}
                onChange={(e) => setTwitterHandle(e.target.value)}
                className="pl-8 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                disabled={isLoading}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>
          
          {foundSave && (
            <div className="bg-slate-700/50 rounded-lg p-4 border border-emerald-500/30">
              <div className="flex items-center space-x-3 mb-3">
                <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <div className="text-white font-semibold">@{foundSave.account.twitterHandle}</div>
                  <div className="text-xs text-slate-400">
                    Last saved: {new Date(foundSave.gameSave.lastSaved).toLocaleString('en-US')}
                  </div>
                </div>
              </div>
              
              <div className="text-sm text-slate-300 mb-2">Game Stats:</div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                <div>Level: {foundSave.gameState.level}</div>
                <div>Coins: {foundSave.gameState.score.toLocaleString()}</div>
                <div>Total Clicks: {foundSave.gameState.totalClicks.toLocaleString()}</div>
                <div>CPS: {foundSave.gameState.cps}</div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex space-x-4">
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={isLoading}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
          >
            Cancel
          </Button>
          
          {!foundSave ? (
            <Button 
              onClick={handleSearch}
              disabled={isLoading}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                  Searching...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                  Search
                </>
              )}
            </Button>
          ) : (
            <Button 
              onClick={handleLoad}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Load Game
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}