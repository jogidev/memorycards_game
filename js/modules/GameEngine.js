/**
 * Game Engine Module
 * Manages the core game logic and state
 */

import { GAME_STATES, GAME_MODES, GAME_CONFIG, SCORING } from '../utils/constants.js';
import { Logger, Random, PerformanceMonitor } from '../utils/helpers.js';
import { CardManager } from './CardManager.js';
import { ScoreManager } from './ScoreManager.js';
import { PlayerManager } from './PlayerManager.js';
import { AnimationManager } from './AnimationManager.js';

export class GameEngine {
  constructor() {
    this.state = GAME_STATES.MENU;
    this.gameMode = GAME_MODES.SINGLE;
    this.cardCount = GAME_CONFIG.DEFAULT_CARDS;
    this.isPaused = false;
    this.isGameOver = false;
    
    // Game state
    this.revealedCards = [];
    this.matchedPairs = 0;
    this.totalPairs = 0;
    this.attempts = 0;
    this.startTime = null;
    this.endTime = null;
    
    // Managers
    this.cardManager = new CardManager();
    this.scoreManager = new ScoreManager();
    this.playerManager = new PlayerManager();
    this.animationManager = new AnimationManager();
    
    // Performance monitoring
    this.performanceMonitor = new PerformanceMonitor();
    
    // Event listeners
    this.eventListeners = new Map();
    
    // Bind methods
    this.handleCardFlip = this.handleCardFlip.bind(this);
    this.handleGameEnd = this.handleGameEnd.bind(this);
    this.handlePause = this.handlePause.bind(this);
    this.handleResume = this.handleResume.bind(this);
    
    Logger.info('Game Engine initialized');
  }

  /**
   * Initialize the game with configuration
   */
  initialize(config = {}) {
    try {
      this.performanceMonitor.mark('game-initialize-start');
      
      // Update configuration
      this.gameMode = config.gameMode || GAME_MODES.SINGLE;
      this.cardCount = config.cardCount || GAME_CONFIG.DEFAULT_CARDS;
      
      // Validate card count
      if (!this.isValidCardCount(this.cardCount)) {
        throw new Error(`Invalid card count: ${this.cardCount}`);
      }
      
      // Initialize managers
      this.cardManager.initialize(this.cardCount);
      this.scoreManager.initialize();
      this.playerManager.initialize(this.gameMode);
      
      // Calculate total pairs
      this.totalPairs = this.cardCount / 2;
      
      // Reset game state
      this.resetGameState();
      
      // Setup event listeners
      this.setupEventListeners();
      
      this.performanceMonitor.mark('game-initialize-end');
      this.performanceMonitor.measure('game-initialize', 'game-initialize-start', 'game-initialize-end');
      
      Logger.info(`Game initialized: ${this.gameMode} mode, ${this.cardCount} cards`);
      return true;
      
    } catch (error) {
      Logger.error('Failed to initialize game:', error);
      return false;
    }
  }

  /**
   * Start a new game
   */
  startGame() {
    try {
      this.performanceMonitor.mark('game-start');
      
      if (this.state !== GAME_STATES.MENU) {
        throw new Error(`Cannot start game from state: ${this.state}`);
      }
      
      // Change state to playing
      this.setState(GAME_STATES.PLAYING);
      
      // Start timer
      this.startTime = Date.now();
      
      // Enable all cards
      this.cardManager.enableAllCards();
      
      // Start first player's turn
      this.playerManager.startTurn();
      
      // Emit game start event
      this.emit('gameStart', {
        gameMode: this.gameMode,
        cardCount: this.cardCount,
        startTime: this.startTime
      });
      
      Logger.info('Game started');
      return true;
      
    } catch (error) {
      Logger.error('Failed to start game:', error);
      return false;
    }
  }

  /**
   * Pause the game
   */
  pauseGame() {
    try {
      if (this.state !== GAME_STATES.PLAYING) {
        Logger.warn(`Cannot pause game from state: ${this.state}`);
        return false;
      }
      
      this.isPaused = true;
      this.setState(GAME_STATES.PAUSED);
      
      // Disable all cards
      this.cardManager.disableAllCards();
      
      // Emit pause event
      this.emit('gamePaused');
      
      Logger.info('Game paused');
      return true;
      
    } catch (error) {
      Logger.error('Failed to pause game:', error);
      return false;
    }
  }

  /**
   * Resume the game
   */
  resumeGame() {
    try {
      if (this.state !== GAME_STATES.PAUSED) {
        Logger.warn(`Cannot resume game from state: ${this.state}`);
        return false;
      }
      
      this.isPaused = false;
      this.setState(GAME_STATES.PLAYING);
      
      // Re-enable cards based on their state
      this.cardManager.enableCardsByState();
      
      // Emit resume event
      this.emit('gameResumed');
      
      Logger.info('Game resumed');
      return true;
      
    } catch (error) {
      Logger.error('Failed to resume game:', error);
      return false;
    }
  }

  /**
   * Restart the game
   */
  restartGame() {
    try {
      this.performanceMonitor.mark('game-restart');
      
      // Reset game state
      this.resetGameState();
      
      // Reset managers
      this.cardManager.reset();
      this.scoreManager.reset();
      this.playerManager.reset();
      
      // Change state back to menu
      this.setState(GAME_STATES.MENU);
      
      // Emit restart event
      this.emit('gameRestarted');
      
      Logger.info('Game restarted');
      return true;
      
    } catch (error) {
      Logger.error('Failed to restart game:', error);
      return false;
    }
  }

  /**
   * End the game
   */
  endGame() {
    try {
      this.performanceMonitor.mark('game-end');
      
      if (this.state === GAME_STATES.MENU) {
        Logger.warn('Cannot end game from menu state');
        return false;
      }
      
      // Set end time
      this.endTime = Date.now();
      
      // Calculate final score
      const finalScore = this.calculateFinalScore();
      
      // Update high scores
      this.scoreManager.updateHighScore(finalScore);
      
      // Determine game result
      const isVictory = this.matchedPairs === this.totalPairs;
      const newState = isVictory ? GAME_STATES.VICTORY : GAME_STATES.GAME_OVER;
      
      // Change state
      this.setState(newState);
      
      // Disable all cards
      this.cardManager.disableAllCards();
      
      // Emit game end event
      this.emit('gameEnd', {
        isVictory,
        finalScore,
        attempts: this.attempts,
        duration: this.getGameDuration(),
        matchedPairs: this.matchedPairs,
        totalPairs: this.totalPairs
      });
      
      Logger.info(`Game ended: ${isVictory ? 'Victory' : 'Game Over'}`);
      return true;
      
    } catch (error) {
      Logger.error('Failed to end game:', error);
      return false;
    }
  }

  /**
   * Handle card flip event
   */
  handleCardFlip(event) {
    try {
      const { card } = event.detail;
      
      if (this.state !== GAME_STATES.PLAYING || this.isPaused) {
        Logger.warn(`Cannot handle card flip in state: ${this.state}`);
        return;
      }
      
      // Add card to revealed cards
      this.revealedCards.push(card);
      
      // Check if we have two cards revealed
      if (this.revealedCards.length === 2) {
        this.processCardPair();
      }
      
      // Emit card flip event
      this.emit('cardFlipped', { card, revealedCount: this.revealedCards.length });
      
    } catch (error) {
      Logger.error('Failed to handle card flip:', error);
    }
  }

  /**
   * Process a pair of revealed cards
   */
  processCardPair() {
    try {
      const [card1, card2] = this.revealedCards;
      
      // Increment attempts
      this.attempts++;
      
      // Check if cards match
      if (card1.logo.id === card2.logo.id) {
        this.handleMatch(card1, card2);
      } else {
        this.handleMismatch(card1, card2);
      }
      
      // Clear revealed cards
      this.revealedCards = [];
      
      // Check if game is over
      if (this.matchedPairs === this.totalPairs) {
        setTimeout(() => this.endGame(), GAME_CONFIG.GAME_END_DELAY);
      }
      
    } catch (error) {
      Logger.error('Failed to process card pair:', error);
    }
  }

  /**
   * Handle matching cards
   */
  handleMatch(card1, card2) {
    try {
      // Mark cards as matched
      card1.match();
      card2.match();
      
      // Increment matched pairs
      this.matchedPairs++;
      
      // Update score
      const matchScore = SCORING.MATCH_BONUS;
      this.scoreManager.addScore(matchScore);
      
      // Update player score in multi-player mode
      if (this.gameMode === GAME_MODES.MULTI) {
        this.playerManager.addScore(matchScore);
      }
      
      // Emit match event
      this.emit('cardsMatched', {
        card1,
        card2,
        matchedPairs: this.matchedPairs,
        totalPairs: this.totalPairs,
        score: matchScore
      });
      
      Logger.info(`Cards matched: ${card1.logo.name}`);
      
    } catch (error) {
      Logger.error('Failed to handle match:', error);
    }
  }

  /**
   * Handle mismatching cards
   */
  handleMismatch(card1, card2) {
    try {
      // Apply attempt penalty
      const penalty = SCORING.ATTEMPT_PENALTY;
      this.scoreManager.addScore(penalty);
      
      // Update player score in multi-player mode
      if (this.gameMode === GAME_MODES.MULTI) {
        this.playerManager.addScore(penalty);
      }
      
      // Flip cards back after delay
      setTimeout(() => {
        card1.flipBack();
        card2.flipBack();
      }, GAME_CONFIG.CARD_REVEAL_DELAY);
      
      // Switch turns in multi-player mode
      if (this.gameMode === GAME_MODES.MULTI) {
        this.playerManager.switchTurn();
      }
      
      // Emit mismatch event
      this.emit('cardsMismatched', {
        card1,
        card2,
        attempts: this.attempts,
        penalty
      });
      
      Logger.info(`Cards mismatched: ${card1.logo.name} vs ${card2.logo.name}`);
      
    } catch (error) {
      Logger.error('Failed to handle mismatch:', error);
    }
  }

  /**
   * Calculate final score
   */
  calculateFinalScore() {
    try {
      let finalScore = this.scoreManager.getCurrentScore();
      
      // Add time bonus
      const gameDuration = this.getGameDuration();
      const timeBonus = Math.max(0, Math.floor(gameDuration * SCORING.TIME_BONUS_MULTIPLIER));
      finalScore += timeBonus;
      
      // Add perfect game bonus
      if (this.attempts === this.totalPairs) {
        finalScore += SCORING.PERFECT_GAME_BONUS;
      }
      
      return finalScore;
      
    } catch (error) {
      Logger.error('Failed to calculate final score:', error);
      return 0;
    }
  }

  /**
   * Get game duration in milliseconds
   */
  getGameDuration() {
    if (!this.startTime) return 0;
    
    const endTime = this.endTime || Date.now();
    return endTime - this.startTime;
  }

  /**
   * Get current game statistics
   */
  getGameStats() {
    return {
      state: this.state,
      gameMode: this.gameMode,
      cardCount: this.cardCount,
      matchedPairs: this.matchedPairs,
      totalPairs: this.totalPairs,
      attempts: this.attempts,
      score: this.scoreManager.getCurrentScore(),
      duration: this.getGameDuration(),
      isPaused: this.isPaused,
      isGameOver: this.isGameOver,
      currentPlayer: this.playerManager.getCurrentPlayer(),
      players: this.playerManager.getAllPlayers()
    };
  }

  /**
   * Validate card count
   */
  isValidCardCount(count) {
    return count >= GAME_CONFIG.MIN_CARDS && 
           count <= GAME_CONFIG.MAX_CARDS && 
           count % 2 === 0;
  }

  /**
   * Set game state
   */
  setState(newState) {
    if (!Object.values(GAME_STATES).includes(newState)) {
      Logger.warn(`Invalid game state: ${newState}`);
      return false;
    }
    
    const oldState = this.state;
    this.state = newState;
    
    // Emit state change event
    this.emit('stateChanged', {
      oldState,
      newState,
      gameStats: this.getGameStats()
    });
    
    Logger.info(`Game state changed: ${oldState} -> ${newState}`);
    return true;
  }

  /**
   * Reset game state
   */
  resetGameState() {
    this.revealedCards = [];
    this.matchedPairs = 0;
    this.attempts = 0;
    this.startTime = null;
    this.endTime = null;
    this.isPaused = false;
    this.isGameOver = false;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Listen for card flip events
    document.addEventListener('cardFlip', this.handleCardFlip);
    
    // Listen for game end events
    document.addEventListener('gameEnd', this.handleGameEnd);
    
    // Listen for pause events
    document.addEventListener('gamePause', this.handlePause);
    
    // Listen for resume events
    document.addEventListener('gameResume', this.handleResume);
  }

  /**
   * Handle game end
   */
  handleGameEnd(event) {
    this.isGameOver = true;
  }

  /**
   * Handle pause
   */
  handlePause() {
    this.pauseGame();
  }

  /**
   * Handle resume
   */
  handleResume() {
    this.resumeGame();
  }

  /**
   * Add event listener
   */
  on(event, callback) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event).push(callback);
  }

  /**
   * Remove event listener
   */
  off(event, callback) {
    if (this.eventListeners.has(event)) {
      const listeners = this.eventListeners.get(event);
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * Emit event
   */
  emit(event, data = {}) {
    if (this.eventListeners.has(event)) {
      this.eventListeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          Logger.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Clean up resources
   */
  destroy() {
    try {
      // Remove event listeners
      document.removeEventListener('cardFlip', this.handleCardFlip);
      document.removeEventListener('gameEnd', this.handleGameEnd);
      document.removeEventListener('gamePause', this.handlePause);
      document.removeEventListener('gameResume', this.handleResume);
      
      // Destroy managers
      this.cardManager.destroy();
      this.scoreManager.destroy();
      this.playerManager.destroy();
      this.animationManager.destroy();
      
      // Clear event listeners
      this.eventListeners.clear();
      
      // Clear performance monitoring
      this.performanceMonitor.clear();
      
      Logger.info('Game Engine destroyed');
      
    } catch (error) {
      Logger.error('Failed to destroy Game Engine:', error);
    }
  }
}
