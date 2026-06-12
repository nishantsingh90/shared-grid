import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userId: null,
  color: null,
  lastClickTime: 0,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.userId = action.payload.userId;
      state.color = action.payload.color;
    },
    setLastClickTime: (state, action) => {
      state.lastClickTime = action.payload;
    }
  }
});

export const { setUser, setLastClickTime } = userSlice.actions;
export default userSlice.reducer;
