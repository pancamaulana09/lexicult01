import { useEffect } from 'react';

interface XPRewardModalProps {
  xp: number;
  onClose: () => void;
}

export function XPRewardModal({ xp, onClose }: XPRewardModalProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="xp-reward-modal">
      <div className="modal-content">
        <h2>+{xp} XP!</h2>
        <p>Great job! Keep up the good work.</p>
        <div className="confetti">🎉</div>
      </div>
    </div>
  );
}