// Audio utility functions for game sound effects and background music
export class GameAudio {
  private audioContext: AudioContext | null = null;
  private isEnabled: boolean = true;
  private backgroundMusicGain: GainNode | null = null;
  private backgroundMusicOscillators: OscillatorNode[] = [];
  private isMusicPlaying: boolean = false;
  private musicVolume: number = 0.3;

  constructor() {
    try {
      // Initialize Web Audio API
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Create background music gain node
      if (this.audioContext) {
        this.backgroundMusicGain = this.audioContext.createGain();
        this.backgroundMusicGain.connect(this.audioContext.destination);
        this.backgroundMusicGain.gain.setValueAtTime(0, this.audioContext.currentTime);
      }
    } catch (error) {
      console.warn('Web Audio API not supported:', error);
      this.audioContext = null;
    }
  }

  // Enable/disable audio
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    // Don't automatically control music with general audio setting
    // Music has its own separate control
  }

  // Set music volume (0.0 to 1.0)
  setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.backgroundMusicGain && this.audioContext) {
      this.backgroundMusicGain.gain.setValueAtTime(
        this.musicVolume * 0.3, 
        this.audioContext.currentTime
      );
    }
  }

  // Resume audio context if suspended (needed for browser autoplay policies)
  private async resumeContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  // Start simple ambient background sound - quiet and peaceful
  async startBackgroundMusic() {
    if (!this.audioContext || !this.backgroundMusicGain || this.isMusicPlaying) {
      return;
    }

    try {
      await this.resumeContext();
      
      if (this.audioContext.state !== 'running') {
        return;
      }

      this.isMusicPlaying = true;

      // Create very simple, quiet ambient sound
      const createAmbientSound = () => {
        if (!this.isMusicPlaying || !this.audioContext || !this.backgroundMusicGain) {
          return;
        }

        // Very low frequency ambient pad for peaceful atmosphere
        const lowPad = this.audioContext!.createOscillator();
        const lowGain = this.audioContext!.createGain();
        const lowFilter = this.audioContext!.createBiquadFilter();

        lowPad.connect(lowFilter);
        lowFilter.connect(lowGain);
        lowGain.connect(this.backgroundMusicGain!);

        lowPad.frequency.setValueAtTime(65.41, this.audioContext!.currentTime); // Very low C2
        lowPad.type = 'sine'; // Pure sine for clean sound
        
        lowFilter.type = 'lowpass';
        lowFilter.frequency.setValueAtTime(300, this.audioContext!.currentTime); // Very low cutoff
        lowFilter.Q.setValueAtTime(0.3, this.audioContext!.currentTime); // Very smooth

        // Very quiet and smooth envelope
        lowGain.gain.setValueAtTime(0, this.audioContext!.currentTime);
        lowGain.gain.linearRampToValueAtTime(this.musicVolume * 0.1, this.audioContext!.currentTime + 3);

        lowPad.start();
        this.backgroundMusicOscillators.push(lowPad);

        // Add subtle high frequency sparkle - very quiet
        setTimeout(() => {
          if (!this.isMusicPlaying) return;
          
          const sparkle = this.audioContext!.createOscillator();
          const sparkleGain = this.audioContext!.createGain();
          const sparkleFilter = this.audioContext!.createBiquadFilter();
          
          sparkle.connect(sparkleFilter);
          sparkleFilter.connect(sparkleGain);
          sparkleGain.connect(this.backgroundMusicGain!);
          
          sparkle.frequency.setValueAtTime(1046.5, this.audioContext!.currentTime); // High C6
          sparkle.type = 'triangle';
          
          sparkleFilter.type = 'lowpass';
          sparkleFilter.frequency.setValueAtTime(1500, this.audioContext!.currentTime);
          sparkleFilter.Q.setValueAtTime(0.5, this.audioContext!.currentTime);
          
          // Very quiet sparkle
          sparkleGain.gain.setValueAtTime(0, this.audioContext!.currentTime);
          sparkleGain.gain.linearRampToValueAtTime(this.musicVolume * 0.02, this.audioContext!.currentTime + 0.5);
          sparkleGain.gain.linearRampToValueAtTime(0, this.audioContext!.currentTime + 3);
          
          sparkle.start();
          sparkle.stop(this.audioContext!.currentTime + 3);
          
          this.backgroundMusicOscillators.push(sparkle);
        }, 5000); // Wait 5 seconds before adding sparkle
      };

      // Set very low initial volume for ambient sound
      this.backgroundMusicGain.gain.setValueAtTime(0, this.audioContext.currentTime);
      this.backgroundMusicGain.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 1);

      // Start the simple ambient sound
      createAmbientSound();

    } catch (error) {
      console.error('Failed to start ambient sound:', error);
      this.isMusicPlaying = false;
    }
  }

  // Stop background music
  stopBackgroundMusic() {
    if (!this.isMusicPlaying) return;

    this.isMusicPlaying = false;

    // Fade out and stop all oscillators
    if (this.backgroundMusicGain && this.audioContext) {
      this.backgroundMusicGain.gain.linearRampToValueAtTime(
        0,
        this.audioContext.currentTime + 1
      );
    }

    setTimeout(() => {
      this.backgroundMusicOscillators.forEach(osc => {
        try {
          osc.stop();
        } catch (e) {
          // Oscillator might already be stopped
        }
      });
      this.backgroundMusicOscillators = [];
    }, 1000);
  }

  // Toggle background music
  toggleBackgroundMusic() {
    if (this.isMusicPlaying) {
      this.stopBackgroundMusic();
    } else {
      this.startBackgroundMusic();
    }
  }

  // Check if music is playing
  isMusicActive() {
    return this.isMusicPlaying;
  }

  // Play click sound effect
  async playClickSound() {
    if (!this.isEnabled || !this.audioContext) return;

    try {
      await this.resumeContext();
      
      // Create oscillator for click sound
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      // Connect audio nodes
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      // Configure sound properties
      oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime); // High pitch
      oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
      
      // Quick click sound envelope
      gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
      
      // Play sound
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.1);
      
    } catch (error) {
      console.warn('Failed to play click sound:', error);
    }
  }

  // Play save sound effect
  async playSaveSound() {
    if (!this.isEnabled || !this.audioContext) return;

    try {
      await this.resumeContext();
      
      // Create multiple oscillators for chord progression
      const oscillators: OscillatorNode[] = [];
      const gainNodes: GainNode[] = [];
      
      // Create a pleasant save sound with multiple tones
      const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5 (C major chord)
      
      frequencies.forEach((freq, index) => {
        const oscillator = this.audioContext!.createOscillator();
        const gainNode = this.audioContext!.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext!.destination);
        
        oscillator.frequency.setValueAtTime(freq, this.audioContext!.currentTime);
        oscillator.type = 'sine';
        
        // Staggered entrance for pleasant chord effect
        const startTime = this.audioContext!.currentTime + (index * 0.05);
        const endTime = startTime + 0.4;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, endTime);
        
        oscillator.start(startTime);
        oscillator.stop(endTime);
        
        oscillators.push(oscillator);
        gainNodes.push(gainNode);
      });
      
    } catch (error) {
      console.warn('Failed to play save sound:', error);
    }
  }

  // Play level up sound effect
  async playLevelUpSound() {
    if (!this.isEnabled || !this.audioContext) return;

    try {
      await this.resumeContext();
      
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      // Rising pitch for level up
      oscillator.frequency.setValueAtTime(261.63, this.audioContext.currentTime); // C4
      oscillator.frequency.linearRampToValueAtTime(523.25, this.audioContext.currentTime + 0.3); // C5
      oscillator.frequency.linearRampToValueAtTime(783.99, this.audioContext.currentTime + 0.6); // G5
      
      oscillator.type = 'triangle';
      
      gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.8);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.8);
      
    } catch (error) {
      console.warn('Failed to play level up sound:', error);
    }
  }

  // Play achievement sound effect
  async playAchievementSound() {
    if (!this.isEnabled || !this.audioContext) return;

    try {
      await this.resumeContext();
      
      // Create a celebratory arpeggio
      const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      
      frequencies.forEach((freq, index) => {
        const oscillator = this.audioContext!.createOscillator();
        const gainNode = this.audioContext!.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext!.destination);
        
        oscillator.frequency.setValueAtTime(freq, this.audioContext!.currentTime);
        oscillator.type = 'triangle';
        
        const startTime = this.audioContext!.currentTime + (index * 0.1);
        const endTime = startTime + 0.3;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, endTime);
        
        oscillator.start(startTime);
        oscillator.stop(endTime);
      });
      
    } catch (error) {
      console.warn('Failed to play achievement sound:', error);
    }
  }
}

// Create a singleton instance
export const gameAudio = new GameAudio();