import React, { useEffect, useState, useRef } from 'react';
import Grid from './components/Grid';
import Overlay from './components/Overlay';

function App() {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });

  // Pan and Zoom logic
  const handleWheel = (e) => {
    e.preventDefault();
    setScale(prev => Math.min(Math.max(0.5, prev - e.deltaY * 0.001), 2.5));
  };

  const handleMouseDown = (e) => {
    isDragging.current = true;
    startPos.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    setPos({
      x: e.clientX - startPos.current.x,
      y: e.clientY - startPos.current.y
    });
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  useEffect(() => {
    const appContainer = document.querySelector('.app-container');
    if (appContainer) {
       appContainer.addEventListener('wheel', handleWheel, { passive: false });
    }
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      if (appContainer) appContainer.removeEventListener('wheel', handleWheel);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [pos]);

  return (
    <div className="app-container" onMouseDown={handleMouseDown}>
      <Overlay />
      <div 
        style={{ 
          transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
          transition: isDragging.current ? 'none' : 'transform 0.1s ease-out',
          cursor: isDragging.current ? 'grabbing' : 'grab'
        }}
      >
        <Grid />
      </div>
    </div>
  );
}

export default App;
