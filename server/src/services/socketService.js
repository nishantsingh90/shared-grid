const GRID_SIZE = 30;
const COOLDOWN_MS = 3000;

// In-memory state 
const gridState = new Map();
const userCooldowns = new Map();

// Helper to generate a random vibrant color for dark mode
const getRandomVibrantColor = () => {
  const hue = Math.floor(Math.random() * 360);
  return `hsl(${hue}, 80%, 60%)`;
};

const initSocketService = (io) => {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // Assign user a random color
    const userColor = getRandomVibrantColor();
    const userId = socket.id;

    // Send initial state to the connected client
    socket.emit('init_state', {
      grid: Object.fromEntries(gridState), // Map to Object for JSON serialization
      userId,
      color: userColor,
      gridSize: GRID_SIZE,
      cooldownMs: COOLDOWN_MS
    });

    socket.on('claim_block', ({ blockId }) => {
      const now = Date.now();
      const lastClick = userCooldowns.get(userId) || 0;

      if (now - lastClick < COOLDOWN_MS) {
        // Still in cooldown
        socket.emit('error_message', { message: 'Cooldown active' });
        return;
      }

      // Validate blockId (e.g., "5,10")
      const [x, y] = blockId.split(',').map(Number);
      if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE || isNaN(x) || isNaN(y)) {
        return; // Invalid block
      }

      // Update state
      const blockData = { userId, color: userColor, timestamp: now };
      gridState.set(blockId, blockData);
      userCooldowns.set(userId, now);

      // Broadcast update to EVERYONE
      io.emit('block_updated', {
        blockId,
        ...blockData
      });
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      // Blocks remain on the grid after disconnect
    });
  });
};

module.exports = {
  initSocketService
};
