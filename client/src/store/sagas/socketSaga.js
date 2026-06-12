import { call, put, take, takeEvery, select, fork } from 'redux-saga/effects';
import { eventChannel } from 'redux-saga';
import { io } from 'socket.io-client';
import { initGrid, updateBlock, claimBlockRequest, gridError } from '../slices/gridSlice';
import { setUser, setLastClickTime } from '../slices/userSlice';

const SOCKET_SERVER_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:4000';

function connectSocket() {
  const socket = io(SOCKET_SERVER_URL);
  return new Promise(resolve => {
    socket.on('connect', () => {
      resolve(socket);
    });
  });
}

function createSocketChannel(socket) {
  return eventChannel(emit => {
    socket.on('init_state', (data) => emit({ type: 'INIT', data }));
    socket.on('block_updated', (data) => emit({ type: 'UPDATE', data }));
    socket.on('error_message', (data) => emit({ type: 'ERROR', data }));

    return () => {
      socket.disconnect();
    };
  });
}

function* watchSocketChannel(socket) {
  const channel = yield call(createSocketChannel, socket);

  while (true) {
    const { type, data } = yield take(channel);

    if (type === 'INIT') {
      yield put(initGrid(data));
      yield put(setUser({ userId: data.userId, color: data.color }));
    } else if (type === 'UPDATE') {
      yield put(updateBlock(data));
    } else if (type === 'ERROR') {
      yield put(gridError(data.message));
    }
  }
}

function* handleClaimBlock(socket, action) {
  const blockId = action.payload;

  // Basic client-side cooldown check
  const state = yield select();
  const { lastClickTime } = state.user;
  const { cooldownMs } = state.grid;
  const now = Date.now();

  if (now - lastClickTime < cooldownMs) {
    return;
  }

  // Update local cooldown
  yield put(setLastClickTime(now));

  // Emit event
  socket.emit('claim_block', { blockId });
}

export default function* rootSaga() {
  const socket = yield call(connectSocket);

  // Start listening to the socket channel concurrently
  yield fork(watchSocketChannel, socket);

  // Listen for outgoing requests
  yield takeEvery(claimBlockRequest.type, handleClaimBlock, socket);
}
