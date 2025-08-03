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
import { gameAudio } from '@/lib/audio-utils';

interface TwitterSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  onSaveSuccess: (twitterHandle: string) => void;
}

export function TwitterSaveModal({ isOpen, onClose, gameState, onSaveSuccess }: TwitterSaveModalProps) {
  const [twitterHandle, setTwitterHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!twitterHandle.trim()) {
      toast({
        title: "Error",
        description: "Please enter your Twitter account name",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    
    try {
      // Normalize Twitter handle (remove @ if present)
      const normalizedHandle = twitterHandle.replace('@', '').toLowerCase();
      
      // Create or get Twitter account
      const accountResponse = await apiRequest('/api/twitter-account', 'POST', {
        twitterHandle: normalizedHandle,
        displayName: displayName || normalizedHandle
      });

      // Save game data
      await apiRequest('/api/game-save', 'POST', {
        twitterAccountId: (accountResponse as any).id,
        gameData: JSON.stringify(gameState)
      });

      // Play save sound
      gameAudio.playSaveSound();
      
      toast({
        title: "Game Saved!",
        description: `Progress successfully saved for @${normalizedHandle}`,
      });

      onSaveSuccess(normalizedHandle);
      onClose();
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save progress. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800/80 backdrop-blur-md border-slate-700/50 max-w-md">
        <DialogHeader>
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
          </div>
          <DialogTitle className="text-xl font-bold text-white text-center">
            Save with Twitter
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-center">
            Save your game progress with a Twitter account name to continue later
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="twitter-handle" className="text-white">
              Twitter Account Name *
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">@</span>
              <Input
                id="twitter-handle"
                placeholder="username"
                value={twitterHandle}
                onChange={(e) => setTwitterHandle(e.target.value)}
                className="pl-8 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                disabled={isSaving}
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="display-name" className="text-white">
              Display Name (Optional)
            </Label>
            <Input
              id="display-name"
              placeholder="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
              disabled={isSaving}
            />
          </div>
          
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="text-sm text-slate-300 mb-2">Preview Game Stats:</div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <div>Level: {gameState.level}</div>
              <div>Coins: {gameState.score.toLocaleString()}</div>
              <div>Total Clicks: {gameState.totalClicks.toLocaleString()}</div>
              <div>CPS: {gameState.cps}</div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex space-x-4">
          <Button 
            variant="outline" 
            onClick={onClose}
            disabled={isSaving}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isSaving ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}