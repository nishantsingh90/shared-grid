import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { claimBlockRequest } from '../store/slices/gridSlice';

const Grid = () => {
  const dispatch = useDispatch();
  const { blocks, gridSize } = useSelector(state => state.grid);
  const { color: userColor } = useSelector(state => state.user);

  const handleBlockClick = (e, x, y) => {
    e.stopPropagation(); // Prevent drag from triggering
    dispatch(claimBlockRequest(`${x},${y}`));
  };

  const gridCells = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const blockId = `${x},${y}`;
      const blockData = blocks[blockId];
      
      const style = {};
      if (blockData) {
        style.backgroundColor = blockData.color;
        style.boxShadow = `0 0 12px ${blockData.color}90`;
      }

      gridCells.push(
        <div
          key={blockId}
          className={`block ${blockData ? 'claimed' : ''}`}
          style={style}
          onClick={(e) => handleBlockClick(e, x, y)}
          onMouseEnter={(e) => {
             if (!blockData && userColor) {
                 e.target.style.backgroundColor = `${userColor}40`;
                 e.target.style.boxShadow = `0 0 8px ${userColor}60`;
             }
          }}
          onMouseLeave={(e) => {
             if (!blockData) {
                 e.target.style.backgroundColor = '';
                 e.target.style.boxShadow = '';
             }
          }}
        />
      );
    }
  }

  return (
    <div 
      className="grid-container"
      style={{
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
      }}
    >
      {gridCells}
    </div>
  );
};

export default Grid;
