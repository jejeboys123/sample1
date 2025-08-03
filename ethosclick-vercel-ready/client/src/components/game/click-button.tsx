import { useState } from 'react';
import { formatNumber } from '@/lib/game-utils';
import logoImage from '@assets/20250730031810_1754239001889.png';
import { gameAudio } from '@/lib/audio-utils';

interface ClickButtonProps {
  onClick: (event: React.MouseEvent) => void;
  clickValue: number;
  level: number;
}

interface FloatingTextProps {
  text: string;
  id: number;
}

function FloatingText({ text, id }: FloatingTextProps) {
  return (
    <div 
      key={id}
      className="absolute text-2xl font-bold text-yellow-400 pointer-events-none animate-[floatUp_1s_ease-out_forwards]"
      style={{
        left: `${Math.random() * 100}px`,
        top: '50%',
        animationDelay: '0ms'
      }}
    >
      {text}
    </div>
  );
}

export function ClickButton({ onClick, clickValue, level }: ClickButtonProps) {
  const [isClicking, setIsClicking] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<{ text: string; id: number }[]>([]);
  const [textIdCounter, setTextIdCounter] = useState(0);

  const handleClick = (event: React.MouseEvent) => {
    onClick(event);
    
    // Play click sound
    gameAudio.playClickSound();
    
    // Visual feedback
    setIsClicking(true);
    setTimeout(() => setIsClicking(false), 300);
    
    // Add floating text
    const newId = textIdCounter + 1;
    setTextIdCounter(newId);
    const newText = { text: `+${formatNumber(clickValue)}`, id: newId };
    setFloatingTexts(prev => [...prev, newText]);
    
    // Remove floating text after animation
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(t => t.id !== newId));
    }, 1000);
  };

  return (
    <div className="relative mb-6">
      <button 
        onClick={handleClick}
        className={`w-48 h-48 mx-auto bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 rounded-full shadow-2xl transition-all duration-200 transform hover:scale-105 active:scale-95 flex items-center justify-center group ${
          isClicking ? 'animate-[bounceCustom_0.3s_ease-in-out]' : ''
        }`}
        style={{
          boxShadow: '0 0 20px rgba(59, 130, 246, 0.5)'
        }}
      >
        <img 
          src={logoImage} 
          alt="EthOSClick Logo" 
          className="w-24 h-24 group-hover:animate-pulse transition-transform"
        />
      </button>
      
      {/* Floating Text Container */}
      <div className="absolute inset-0 pointer-events-none">
        {floatingTexts.map((floatingText) => (
          <FloatingText key={floatingText.id} {...floatingText} />
        ))}
      </div>
    </div>
  );
}
