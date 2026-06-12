import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

const Overlay = () => {
  const { userId, color, lastClickTime } = useSelector(state => state.user);
  const { cooldownMs, blocks } = useSelector(state => state.grid);
  
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  useEffect(() => {
    if (!lastClickTime) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = now - lastClickTime;
      if (diff >= cooldownMs) {
        setCooldownRemaining(0);
        clearInterval(interval);
      } else {
        setCooldownRemaining(cooldownMs - diff);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [lastClickTime, cooldownMs]);

  const progress = cooldownRemaining > 0 ? (cooldownRemaining / cooldownMs) * 100 : 0;
  
  const ownedBlocks = Object.values(blocks).filter(b => b.userId === userId).length;
  const isReady = progress === 0;

  return (
    <div className="overlay" onMouseDown={(e) => e.stopPropagation()}>
      <h1>Shared Grid</h1>
      
      {userId ? (
        <>
          <div className="user-info">
            <div className="color-badge" style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}` }} />
            <span>Player {userId.substring(0, 5)}</span>
          </div>
          <div style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>
            Captured: <strong style={{ color: 'var(--text-primary)', fontSize: '1.2rem' }}>{ownedBlocks}</strong> blocks
          </div>

          <div className="cooldown-bar-container">
            <div 
              className="cooldown-bar" 
              style={{ 
                width: `${progress}%`,
                backgroundColor: isReady ? '#4caf50' : '#ff4757'
              }} 
            />
          </div>
          <div style={{ 
            fontSize: '0.75rem', 
            marginTop: '6px', 
            textAlign: 'right', 
            fontWeight: 'bold',
            color: isReady ? '#4caf50' : '#ff4757' 
          }}>
            {isReady ? 'READY' : 'COOLDOWN'}
          </div>
        </>
      ) : (
        <div style={{ color: 'var(--text-secondary)' }}>Connecting to server...</div>
      )}
    </div>
  );
};

export default Overlay;
