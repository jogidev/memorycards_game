/**
 * Main Entry Point
 * Initializes and runs the Memory Cards Game
 */

import { GameEngine } from './modules/GameEngine.js';
import { Logger, PerformanceMonitor } from './utils/helpers.js';
import { GAME_MODES, GAME_CONFIG } from './utils/constants.js';

class MemoryGame {
  constructor() {
    this.gameEngine = null;
    this.performanceMonitor = new PerformanceMonitor();
    this.isInitialized = false;
    
    // DOM elements
    this.elements = {
      gameMenu: null,
      gameBoard: null,
      cardsContainer: null,
      startButton: null,
      modeButtons: [],
      countButtons: [],
      playerName: null,
      turnIndicator: null,
      attempts: null,
      score: null,
      timer: null,
      pauseButton: null,
      restartButton: null,
      menuButton: null,
      rulesButton: null,
      statsButton: null
    };
    
    // Game state
    this.currentGameMode = GAME_MODES.SINGLE;
    this.currentCardCount = GAME_CONFIG.DEFAULT_CARDS;
    
    // Timer
    this.gameTimer = null;
    this.gameStartTime = null;
    
    // Bind methods
    this.handleStartGame = this.handleStartGame.bind(this);
    this.handleModeChange = this.handleModeChange.bind(this);
    this.handleCountChange = this.handleCountChange.bind(this);
    this.handlePause = this.handlePause.bind(this);
    this.handleRestart = this.handleRestart.bind(this);
    this.handleMenu = this.handleMenu.bind(this);
    this.handleRules = this.handleRules.bind(this);
    this.handleStats = this.handleStats.bind(this);
    this.updateTimer = this.updateTimer.bind(this);
    this.handleGameStateChange = this.handleGameStateChange.bind(this);
    this.handleCardFlip = this.handleCardFlip.bind(this);
    this.handleCardsMatched = this.handleCardsMatched.bind(this);
    this.handleCardsMismatched = this.handleCardsMismatched.bind(this);
    this.handleGameEnd = this.handleGameEnd.bind(this);
    
    Logger.info('Memory Game instance created');
  }

  /**
   * Initialize the game
   */
  async initialize() {
    try {
      this.performanceMonitor.mark('app-initialize-start');
      
      Logger.info('Initializing Memory Game...');
      
      // Wait for DOM to be ready
      if (document.readyState === 'loading') {
        await new Promise(resolve => {
          document.addEventListener('DOMContentLoaded', resolve);
        });
      }
      
      // Initialize DOM elements
      this.initializeElements();
      
      // Initialize game engine
      this.gameEngine = new GameEngine();
      
      // Setup event listeners
      this.setupEventListeners();
      
      // Setup game engine event listeners
      this.setupGameEngineEvents();
      
      // Initialize UI state
      this.updateUIState();
      
      this.isInitialized = true;
      
      this.performanceMonitor.mark('app-initialize-end');
      this.performanceMonitor.measure('app-initialize', 'app-initialize-start', 'app-initialize-end');
      
      Logger.info('Memory Game initialized successfully');
      
      // Emit ready event
      document.dispatchEvent(new CustomEvent('gameReady'));
      
    } catch (error) {
      Logger.error('Failed to initialize Memory Game:', error);
      this.showError('Failed to initialize game. Please refresh the page.');
    }
  }

  /**
   * Initialize DOM elements
   */
  initializeElements() {
    try {
      // Main sections
      this.elements.gameMenu = document.getElementById('game-menu');
      this.elements.gameBoard = document.getElementById('game-board');
      this.elements.cardsContainer = document.getElementById('cards-container');
      
      // Menu elements
      this.elements.startButton = document.getElementById('start-game-btn');
      this.elements.modeButtons = document.querySelectorAll('.mode-btn');
      this.elements.countButtons = document.querySelectorAll('.count-btn');
      
      // Game board elements
      this.elements.playerName = document.getElementById('player-name');
      this.elements.turnIndicator = document.getElementById('turn-indicator');
      this.elements.attempts = document.getElementById('attempts');
      this.elements.score = document.getElementById('score');
      this.elements.timer = document.getElementById('timer');
      
      // Control buttons
      this.elements.pauseButton = document.getElementById('pause-btn');
      this.elements.restartButton = document.getElementById('restart-btn');
      this.elements.menuButton = document.getElementById('menu-btn');
      
      // Navigation buttons
      this.elements.rulesButton = document.getElementById('rules-btn');
      this.elements.statsButton = document.getElementById('stats-btn');
      
      // Validate required elements
      const requiredElements = [
        'gameMenu', 'gameBoard', 'cardsContainer', 'startButton',
        'playerName', 'turnIndicator', 'attempts', 'score', 'timer'
      ];
      
      for (const elementName of requiredElements) {
        if (!this.elements[elementName]) {
          throw new Error(`Required element not found: ${elementName}`);
        }
      }
      
      Logger.info('DOM elements initialized successfully');
      
    } catch (error) {
      Logger.error('Failed to initialize DOM elements:', error);
      throw error;
    }
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    try {
      // Menu event listeners
      this.elements.startButton.addEventListener('click', this.handleStartGame);
      
      // Mode selection
      this.elements.modeButtons.forEach(button => {
        button.addEventListener('click', () => this.handleModeChange(button));
      });
      
      // Card count selection
      this.elements.countButtons.forEach(button => {
        button.addEventListener('click', () => this.handleCountChange(button));
      });
      
      // Game control event listeners
      this.elements.pauseButton.addEventListener('click', this.handlePause);
      this.elements.restartButton.addEventListener('click', this.handleRestart);
      this.elements.menuButton.addEventListener('click', this.handleMenu);
      
      // Navigation event listeners
      this.elements.rulesButton.addEventListener('click', this.handleRules);
      this.elements.statsButton.addEventListener('click', this.handleStats);
      
      // Keyboard navigation
      document.addEventListener('keydown', this.handleKeyboardNavigation.bind(this));
      
      Logger.info('Event listeners setup successfully');
      
    } catch (error) {
      Logger.error('Failed to setup event listeners:', error);
      throw error;
    }
  }

  /**
   * Setup game engine event listeners
   */
  setupGameEngineEvents() {
    if (!this.gameEngine) return;
    
    // Game state events
    this.gameEngine.on('stateChanged', this.handleGameStateChange);
    this.gameEngine.on('gameStart', this.handleGameStart.bind(this));
    this.gameEngine.on('gameEnd', this.handleGameEnd);
    
    // Gameplay events
    this.gameEngine.on('cardFlipped', this.handleCardFlip);
    this.gameEngine.on('cardsMatched', this.handleCardsMatched);
    this.gameEngine.on('gamePaused', this.handleGamePaused.bind(this));
    this.gameEngine.on('gameResumed', this.handleGameResumed.bind(this));
    
    Logger.info('Game engine event listeners setup successfully');
  }

  /**
   * Handle start game button click
   */
  async handleStartGame() {
    try {
      if (!this.gameEngine) {
        throw new Error('Game engine not initialized');
      }
      
      Logger.info('Starting new game...');
      
      // Initialize game engine with current settings
      const success = this.gameEngine.initialize({
        gameMode: this.currentGameMode,
        cardCount: this.currentCardCount
      });
      
      if (!success) {
        throw new Error('Failed to initialize game engine');
      }
      
      // Start the game
      const gameStarted = this.gameEngine.startGame();
      
      if (!gameStarted) {
        throw new Error('Failed to start game');
      }
      
      // Start timer
      this.startGameTimer();
      
      Logger.info('Game started successfully');
      
    } catch (error) {
      Logger.error('Failed to start game:', error);
      this.showError('Failed to start game. Please try again.');
    }
  }

  /**
   * Handle game mode change
   */
  handleModeChange(clickedButton) {
    try {
      const newMode = clickedButton.dataset.mode;
      
      if (newMode === this.currentGameMode) return;
      
      // Update active state
      this.elements.modeButtons.forEach(button => {
        button.classList.remove('active');
        button.setAttribute('aria-pressed', 'false');
      });
      
      clickedButton.classList.add('active');
      clickedButton.setAttribute('aria-pressed', 'true');
      
      // Update current mode
      this.currentGameMode = newMode;
      
      Logger.info(`Game mode changed to: ${newMode}`);
      
    } catch (error) {
      Logger.error('Failed to change game mode:', error);
    }
  }

  /**
   * Handle card count change
   */
  handleCountChange(clickedButton) {
    try {
      const newCount = parseInt(clickedButton.dataset.count);
      
      if (newCount === this.currentCardCount) return;
      
      // Update active state
      this.elements.countButtons.forEach(button => {
        button.classList.remove('active');
      });
      
      clickedButton.classList.add('active');
      
      // Update current count
      this.currentCardCount = newCount;
      
      Logger.info(`Card count changed to: ${newCount}`);
      
    } catch (error) {
      Logger.error('Failed to change card count:', error);
    }
  }

  /**
   * Handle pause button click
   */
  handlePause() {
    try {
      if (!this.gameEngine) return;
      
      if (this.gameEngine.state === 'playing') {
        this.gameEngine.pauseGame();
      } else if (this.gameEngine.state === 'paused') {
        this.gameEngine.resumeGame();
      }
      
    } catch (error) {
      Logger.error('Failed to handle pause:', error);
    }
  }

  /**
   * Handle restart button click
   */
  handleRestart() {
    try {
      if (!this.gameEngine) return;
      
      this.gameEngine.restartGame();
      this.stopGameTimer();
      this.updateUIState();
      
    } catch (error) {
      Logger.error('Failed to handle restart:', error);
    }
  }

  /**
   * Handle menu button click
   */
  handleMenu() {
    try {
      if (!this.gameEngine) return;
      
      this.gameEngine.restartGame();
      this.stopGameTimer();
      this.updateUIState();
      
    } catch (error) {
      Logger.error('Failed to handle menu:', error);
    }
  }

  /**
   * Handle rules button click
   */
  handleRules() {
    try {
      this.showModal('Game Rules', this.getRulesContent());
    } catch (error) {
      Logger.error('Failed to show rules:', error);
    }
  }

  /**
   * Handle stats button click
   */
  handleStats() {
    try {
      const stats = this.getGameStats();
      this.showModal('Game Statistics', this.getStatsContent(stats));
    } catch (error) {
      Logger.error('Failed to show stats:', error);
    }
  }

  /**
   * Handle keyboard navigation
   */
  handleKeyboardNavigation(event) {
    try {
      switch (event.key) {
        case 'Escape':
          if (this.gameEngine && this.gameEngine.state === 'playing') {
            this.handlePause();
          }
          break;
        case 'r':
        case 'R':
          if (this.gameEngine && this.gameEngine.state === 'playing') {
            this.handleRestart();
          }
          break;
        case 'm':
        case 'M':
          this.handleMenu();
          break;
      }
    } catch (error) {
      Logger.error('Failed to handle keyboard navigation:', error);
    }
  }

  /**
   * Handle game state change
   */
  handleGameStateChange(data) {
    try {
      const { newState, gameStats } = data;
      
      Logger.info(`Game state changed to: ${newState}`);
      
      // Update UI based on new state
      this.updateUIState();
      
      // Handle specific state changes
      switch (newState) {
        case 'playing':
          this.showGameBoard();
          break;
        case 'menu':
          this.showGameMenu();
          break;
        case 'paused':
          this.updatePauseButton(true);
          break;
        case 'victory':
        case 'gameOver':
          this.handleGameEnd(gameStats);
          break;
      }
      
    } catch (error) {
      Logger.error('Failed to handle game state change:', error);
    }
  }

  /**
   * Handle game start
   */
  handleGameStart(data) {
    try {
      Logger.info('Game started:', data);
      this.updateGameStats(data);
      
    } catch (error) {
      Logger.error('Failed to handle game start:', error);
    }
  }

  /**
   * Handle game pause
   */
  handleGamePaused() {
    try {
      this.updatePauseButton(true);
      Logger.info('Game paused');
      
    } catch (error) {
      Logger.error('Failed to handle game pause:', error);
    }
  }

  /**
   * Handle game resume
   */
  handleGameResumed() {
    try {
      this.updatePauseButton(false);
      Logger.info('Game resumed');
      
    } catch (error) {
      Logger.error('Failed to handle game resume:', error);
    }
  }

  /**
   * Handle card flip
   */
  handleCardFlip(data) {
    try {
      const { card, revealedCount } = data;
      Logger.debug(`Card flipped: ${card.logo.name}, revealed: ${revealedCount}`);
      
    } catch (error) {
      Logger.error('Failed to handle card flip:', error);
    }
  }

  /**
   * Handle cards matched
   */
  handleCardsMatched(data) {
    try {
      const { card1, card2, matchedPairs, totalPairs, score } = data;
      
      // Update score display
      this.updateScore(score);
      
      // Update matched pairs display
      this.updateMatchedPairs(matchedPairs, totalPairs);
      
      Logger.info(`Cards matched: ${card1.logo.name} and ${card2.logo.name}`);
      
    } catch (error) {
      Logger.error('Failed to handle cards matched:', error);
    }
  }

  /**
   * Handle cards mismatched
   */
  handleCardsMismatched(data) {
    try {
      const { card1, card2, attempts, penalty } = data;
      
      // Update attempts display
      this.updateAttempts(attempts);
      
      // Update score display
      this.updateScore(penalty);
      
      Logger.info(`Cards mismatched: ${card1.logo.name} vs ${card2.logo.name}`);
      
    } catch (error) {
      Logger.error('Failed to handle cards mismatched:', error);
    }
  }

  /**
   * Handle game end
   */
  handleGameEnd(data) {
    try {
      const { isVictory, finalScore, attempts, duration, matchedPairs, totalPairs } = data;
      
      // Stop timer
      this.stopGameTimer();
      
      // Show game end modal
      const title = isVictory ? '🎉 Congratulations! 🎉' : 'Game Over';
      const content = this.getGameEndContent(data);
      this.showModal(title, content);
      
      Logger.info(`Game ended: ${isVictory ? 'Victory' : 'Game Over'}`);
      
    } catch (error) {
      Logger.error('Failed to handle game end:', error);
    }
  }

  /**
   * Start game timer
   */
  startGameTimer() {
    try {
      this.gameStartTime = Date.now();
      this.gameTimer = setInterval(this.updateTimer, 1000);
      Logger.debug('Game timer started');
      
    } catch (error) {
      Logger.error('Failed to start game timer:', error);
    }
  }

  /**
   * Stop game timer
   */
  stopGameTimer() {
    try {
      if (this.gameTimer) {
        clearInterval(this.gameTimer);
        this.gameTimer = null;
        Logger.debug('Game timer stopped');
      }
      
    } catch (error) {
      Logger.error('Failed to stop game timer:', error);
    }
  }

  /**
   * Update timer display
   */
  updateTimer() {
    try {
      if (!this.gameStartTime || !this.elements.timer) return;
      
      const elapsed = Math.floor((Date.now() - this.gameStartTime) / 1000);
      const minutes = Math.floor(elapsed / 60);
      const seconds = elapsed % 60;
      
      const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      this.elements.timer.textContent = timeString;
      
    } catch (error) {
      Logger.error('Failed to update timer:', error);
    }
  }

  /**
   * Update UI state
   */
  updateUIState() {
    try {
      if (!this.gameEngine) {
        this.showGameMenu();
        return;
      }
      
      const state = this.gameEngine.state;
      
      if (state === 'menu') {
        this.showGameMenu();
      } else {
        this.showGameBoard();
      }
      
    } catch (error) {
      Logger.error('Failed to update UI state:', error);
    }
  }

  /**
   * Show game menu
   */
  showGameMenu() {
    try {
      this.elements.gameMenu.classList.remove('hidden');
      this.elements.gameBoard.classList.add('hidden');
      
      // Reset timer
      if (this.elements.timer) {
        this.elements.timer.textContent = '00:00';
      }
      
      Logger.debug('Game menu shown');
      
    } catch (error) {
      Logger.error('Failed to show game menu:', error);
    }
  }

  /**
   * Show game board
   */
  showGameBoard() {
    try {
      this.elements.gameMenu.classList.add('hidden');
      this.elements.gameBoard.classList.remove('hidden');
      
      Logger.debug('Game board shown');
      
    } catch (error) {
      Logger.error('Failed to show game board:', error);
    }
  }

  /**
   * Update pause button state
   */
  updatePauseButton(isPaused) {
    try {
      if (!this.elements.pauseButton) return;
      
      if (isPaused) {
        this.elements.pauseButton.textContent = '▶️ Resume';
        this.elements.pauseButton.setAttribute('aria-label', 'Resume game');
      } else {
        this.elements.pauseButton.textContent = '⏸️ Pause';
        this.elements.pauseButton.setAttribute('aria-label', 'Pause game');
      }
      
    } catch (error) {
      Logger.error('Failed to update pause button:', error);
    }
  }

  /**
   * Update game statistics
   */
  updateGameStats(stats) {
    try {
      if (!stats) return;
      
      // Update player info
      if (stats.currentPlayer && this.elements.playerName) {
        this.elements.playerName.textContent = stats.currentPlayer.name;
      }
      
      // Update turn indicator
      if (this.elements.turnIndicator) {
        const turnText = this.elements.turnIndicator.querySelector('.turn-text');
        if (turnText) {
          turnText.textContent = stats.gameMode === 'multi' ? 'Your Turn' : 'Playing';
        }
      }
      
      // Update attempts
      if (this.elements.attempts) {
        this.elements.attempts.textContent = stats.attempts || 0;
      }
      
      // Update score
      if (this.elements.score) {
        this.elements.score.textContent = stats.score || 0;
      }
      
    } catch (error) {
      Logger.error('Failed to update game stats:', error);
    }
  }

  /**
   * Update score display
   */
  updateScore(scoreChange) {
    try {
      if (!this.elements.score) return;
      
      const currentScore = parseInt(this.elements.score.textContent) || 0;
      const newScore = Math.max(0, currentScore + scoreChange);
      this.elements.score.textContent = newScore;
      
    } catch (error) {
      Logger.error('Failed to update score:', error);
    }
  }

  /**
   * Update attempts display
   */
  updateAttempts(attempts) {
    try {
      if (!this.elements.attempts) return;
      
      this.elements.attempts.textContent = attempts;
      
    } catch (error) {
      Logger.error('Failed to update attempts:', error);
    }
  }

  /**
   * Update matched pairs display
   */
  updateMatchedPairs(matched, total) {
    try {
      // This could be used to show progress or update a progress bar
      Logger.debug(`Matched pairs: ${matched}/${total}`);
      
    } catch (error) {
      Logger.error('Failed to update matched pairs:', error);
    }
  }

  /**
   * Show modal
   */
  showModal(title, content) {
    try {
      const modal = document.getElementById('modal');
      const modalTitle = document.getElementById('modal-title');
      const modalContent = document.getElementById('modal-content');
      const modalOverlay = document.getElementById('modal-overlay');
      
      if (!modal || !modalTitle || !modalContent || !modalOverlay) {
        Logger.warn('Modal elements not found');
        return;
      }
      
      // Set modal content
      modalTitle.textContent = title;
      modalContent.innerHTML = content;
      
      // Show modal
      modalOverlay.classList.remove('hidden');
      
      // Focus modal for accessibility
      modal.focus();
      
      // Setup close functionality
      const closeButton = document.getElementById('modal-close');
      if (closeButton) {
        const closeModal = () => {
          modalOverlay.classList.add('hidden');
          closeButton.removeEventListener('click', closeModal);
        };
        closeButton.addEventListener('click', closeModal);
      }
      
      // Close on overlay click
      modalOverlay.addEventListener('click', (event) => {
        if (event.target === modalOverlay) {
          modalOverlay.classList.add('hidden');
        }
      });
      
      Logger.debug('Modal shown:', title);
      
    } catch (error) {
      Logger.error('Failed to show modal:', error);
    }
  }

  /**
   * Show error message
   */
  showError(message) {
    try {
      this.showModal('Error', `<p class="text-error">${message}</p>`);
      Logger.error('Error shown to user:', message);
      
    } catch (error) {
      Logger.error('Failed to show error:', error);
      // Fallback to console
      console.error('Game Error:', message);
    }
  }

  /**
   * Get rules content
   */
  getRulesContent() {
    return `
      <div class="rules-content">
        <h3>How to Play</h3>
        <ol>
          <li>Click on cards to reveal company logos</li>
          <li>Find matching pairs of the same company</li>
          <li>Complete all pairs to win the game</li>
          <li>Try to use as few attempts as possible</li>
        </ol>
        
        <h3>Scoring</h3>
        <ul>
          <li>Match: +10 points</li>
          <li>Mismatch: -1 point</li>
          <li>Time bonus: Faster completion = higher score</li>
          <li>Perfect game bonus: +50 points</li>
        </ul>
        
        <h3>Game Modes</h3>
        <ul>
          <li><strong>Single Player:</strong> Beat your own high score</li>
          <li><strong>Two Players:</strong> Take turns, highest score wins</li>
        </ul>
      </div>
    `;
  }

  /**
   * Get stats content
   */
  getStatsContent(stats) {
    return `
      <div class="stats-content">
        <h3>Game Statistics</h3>
        <div class="stat-grid">
          <div class="stat-item">
            <span class="stat-label">Games Played:</span>
            <span class="stat-value">${stats.gamesPlayed || 0}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">High Score:</span>
            <span class="stat-value">${stats.highScore || 0}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Best Time:</span>
            <span class="stat-value">${stats.bestTime || 'N/A'}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Perfect Games:</span>
            <span class="stat-value">${stats.perfectGames || 0}</span>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Get game end content
   */
  getGameEndContent(data) {
    const { isVictory, finalScore, attempts, duration, matchedPairs, totalPairs } = data;
    
    const durationMinutes = Math.floor(duration / 60000);
    const durationSeconds = Math.floor((duration % 60000) / 1000);
    const timeString = `${durationMinutes}:${durationSeconds.toString().padStart(2, '0')}`;
    
    return `
      <div class="game-end-content">
        <div class="result-summary">
          <h3>${isVictory ? '🎉 You Won! 🎉' : 'Game Complete'}</h3>
          <p>Final Score: <strong>${finalScore}</strong></p>
          <p>Time: <strong>${timeString}</strong></p>
          <p>Attempts: <strong>${attempts}</strong></p>
          <p>Pairs Found: <strong>${matchedPairs}/${totalPairs}</strong></p>
        </div>
        
        <div class="game-actions">
          <button class="btn btn-primary" onclick="this.closest('.modal-overlay').classList.add('hidden')">
            Play Again
          </button>
          <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').classList.add('hidden')">
            Back to Menu
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Get game statistics
   */
  getGameStats() {
    // This would typically load from localStorage or a backend
    return {
      gamesPlayed: 0,
      highScore: 0,
      bestTime: 'N/A',
      perfectGames: 0
    };
  }

  /**
   * Clean up resources
   */
  destroy() {
    try {
      // Stop timer
      this.stopGameTimer();
      
      // Destroy game engine
      if (this.gameEngine) {
        this.gameEngine.destroy();
        this.gameEngine = null;
      }
      
      // Clear performance monitoring
      this.performanceMonitor.clear();
      
      Logger.info('Memory Game destroyed');
      
    } catch (error) {
      Logger.error('Failed to destroy Memory Game:', error);
    }
  }
}

// Initialize the game when the page loads
let memoryGame = null;

document.addEventListener('DOMContentLoaded', async () => {
  try {
    memoryGame = new MemoryGame();
    await memoryGame.initialize();
    
    Logger.info('Memory Game loaded successfully');
    
  } catch (error) {
    Logger.error('Failed to load Memory Game:', error);
    console.error('Game failed to load:', error);
  }
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  if (memoryGame) {
    memoryGame.destroy();
  }
});

// Export for debugging/development
if (typeof window !== 'undefined') {
  window.MemoryGame = MemoryGame;
  window.memoryGame = memoryGame;
}
