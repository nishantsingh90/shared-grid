import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  blocks: {}, // blockId -> { userId, color, timestamp }
  gridSize: 30, // Default, overridden by server
  cooldownMs: 3000,
  error: null,
};

const gridSlice = createSlice({
  name: 'grid',
  initialState,
  reducers: {
    initGrid: (state, action) => {
      state.blocks = action.payload.grid;
      state.gridSize = action.payload.gridSize;
      state.cooldownMs = action.payload.cooldownMs;
    },
    updateBlock: (state, action) => {
      const { blockId, userId, color, timestamp } = action.payload;
      state.blocks[blockId] = { userId, color, timestamp };
    },
    claimBlockRequest: (state, action) => {
      // Handled by saga
    },
    gridError: (state, action) => {
      state.error = action.payload;
    }
  }
});

export const { initGrid, updateBlock, claimBlockRequest, gridError } = gridSlice.actions;
export default gridSlice.reducer;
