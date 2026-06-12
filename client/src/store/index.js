import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import gridReducer from './slices/gridSlice';
import userReducer from './slices/userSlice';
import rootSaga from './sagas/socketSaga';

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: {
    grid: gridReducer,
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) => 
    getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
});

sagaMiddleware.run(rootSaga);
