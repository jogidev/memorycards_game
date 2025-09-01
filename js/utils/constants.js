/**
 * Game Constants and Configuration
 */

// Game Configuration
export const GAME_CONFIG = {
  MIN_CARDS: 8,
  MAX_CARDS: 20,
  DEFAULT_CARDS: 12,
  CARD_REVEAL_DELAY: 1000, // 1 second
  MATCH_ANIMATION_DURATION: 600, // 600ms
  MISMATCH_ANIMATION_DURATION: 600, // 600ms
  FLIP_ANIMATION_DURATION: 350, // 350ms
  GAME_END_DELAY: 2000, // 2 seconds
};

// Card Count Options
export const CARD_COUNT_OPTIONS = [8, 12, 16, 20];

// Game Modes
export const GAME_MODES = {
  SINGLE: 'single',
  MULTI: 'multi',
};

// Game States
export const GAME_STATES = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameOver',
  VICTORY: 'victory',
};

// Card States
export const CARD_STATES = {
  HIDDEN: 'hidden',
  REVEALED: 'revealed',
  MATCHED: 'matched',
  DISABLED: 'disabled',
  LOADING: 'loading',
  ERROR: 'error',
};

// Animation Classes
export const ANIMATION_CLASSES = {
  FLIPPING: 'flipping',
  MATCHING: 'matching',
  MISMATCH: 'mismatch',
  LOADING: 'loading',
  ERROR: 'error',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  HIGH_SCORES: 'memoryGame_highScores',
  GAME_STATS: 'memoryGame_stats',
  SETTINGS: 'memoryGame_settings',
  LAST_GAME: 'memoryGame_lastGame',
};

// Scoring System
export const SCORING = {
  MATCH_BONUS: 10,
  TIME_BONUS_MULTIPLIER: 0.1,
  ATTEMPT_PENALTY: -1,
  PERFECT_GAME_BONUS: 50,
};

// Timer Configuration
export const TIMER_CONFIG = {
  UPDATE_INTERVAL: 100, // 100ms
  DISPLAY_FORMAT: 'mm:ss',
};

// Company Logos (Local placeholder images using data URLs)
export const COMPANY_LOGOS = [
  { id: 'apple', name: 'Apple', url: 'assets/logos/apple-logo.svg' },
  { id: 'google', name: 'Google', url: 'assets/logos/google-logo.svg' },
  { id: 'microsoft', name: 'Microsoft', url: 'assets/logos/microsoft-logo.svg' },
  { id: 'amazon', name: 'Amazon', url: 'assets/logos/amazon-logo.svg' },
  { id: 'facebook', name: 'Facebook', url: 'assets/logos/facebook-logo.svg' },
  { id: 'netflix', name: 'Netflix', url: 'assets/logos/netflix-logo.svg' },
  { id: 'tesla', name: 'Tesla', url: 'assets/logos/tesla-logo.svg' },
  { id: 'nike', name: 'Nike', url: 'assets/logos/nike-logo.svg' },
  { id: 'coca-cola', name: 'Coca-Cola', url: 'assets/logos/coca-cola-logo.svg' },
  { id: 'mcdonalds', name: 'McDonald's', url: 'assets/logos/mcdonalds-logo.svg' },
  { id: 'starbucks', name: 'Starbucks', url: 'assets/logos/starbucks-logo.svg' },
  { id: 'adidas', name: 'Adidas', url: 'assets/logos/adidas-logo.svg' },
  { id: 'disney', name: 'Disney', url: 'assets/logos/disney-logo.svg' },
  { id: 'sony', name: 'Sony', url: 'assets/logos/sony-logo.svg' },
  { id: 'samsung', name: 'Samsung', url: 'assets/logos/samsung-logo.svg' },
  { id: 'intel', name: 'Intel', url: 'assets/logos/intel-logo.svg' },
  { id: 'ibm', name: 'IBM', url: 'assets/logos/ibm-logo.svg' },
  { id: 'oracle', name: 'Oracle', url: 'assets/logos/oracle-logo.svg' },
  { id: 'cisco', name: 'Cisco', url: 'assets/logos/cisco-logo.svg' },
  { id: 'dell', name: 'Dell', url: 'assets/logos/dell-logo.svg' },
];

// Error Messages
export const ERROR_MESSAGES = {
  ASSET_LOAD_FAILED: 'Failed to load game assets',
  INVALID_GAME_STATE: 'Invalid game state',
  CARD_NOT_FOUND: 'Card not found',
  INVALID_MOVE: 'Invalid move',
  NETWORK_ERROR: 'Network error occurred',
  STORAGE_ERROR: 'Failed to save game data',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  GAME_SAVED: 'Game saved successfully',
  HIGH_SCORE: 'New high score!',
  PERFECT_GAME: 'Perfect game!',
  GAME_COMPLETED: 'Game completed!',
};

// Audio Configuration
export const AUDIO_CONFIG = {
  ENABLED: true,
  VOLUME: 0.5,
  SOUNDS: {
    CARD_FLIP: 'card-flip.mp3',
    CARD_MATCH: 'card-match.mp3',
    CARD_MISMATCH: 'card-mismatch.mp3',
    GAME_WIN: 'game-win.mp3',
    GAME_LOSE: 'game-lose.mp3',
    BUTTON_CLICK: 'button-click.mp3',
  },
};

// Performance Configuration
export const PERFORMANCE_CONFIG = {
  MAX_FPS: 60,
  ANIMATION_THRESHOLD: 16, // 16ms for 60fps
  DEBOUNCE_DELAY: 150,
  THROTTLE_DELAY: 100,
};

// Accessibility Configuration
export const ACCESSIBILITY_CONFIG = {
  SCREEN_READER_SUPPORT: true,
  KEYBOARD_NAVIGATION: true,
  HIGH_CONTRAST_SUPPORT: true,
  REDUCED_MOTION_SUPPORT: true,
  FOCUS_INDICATORS: true,
};

// Debug Configuration
export const DEBUG_CONFIG = {
  ENABLED: true,                   // Enable debug mode
  LOG_LEVEL: 'debug',              // Log level: debug, info, warn, error
  SHOW_PERFORMANCE: true,          // Show performance metrics
  SHOW_STATE_CHANGES: true,        // Log state changes
  SHOW_ANIMATION_FRAMES: true,     // Show animation frame info
};
