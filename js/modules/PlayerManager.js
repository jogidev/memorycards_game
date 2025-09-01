/**
 * Player Manager Module
 * Manages players, turns, and player-specific data
 */

import { GAME_MODES } from '../utils/constants.js';
import { Logger } from '../utils/helpers.js';

export class PlayerManager {
  constructor() {
    this.players = [];
    this.currentPlayerIndex = 0;
    this.gameMode = GAME_MODES.SINGLE;
    this.isInitialized = false;
    
    Logger.info('Player Manager initialized');
  }

  /**
   * Initialize the player manager
   */
  initialize(gameMode) {
    try {
      this.gameMode = gameMode;
      
      // Create players based on game mode
      if (gameMode === GAME_MODES.SINGLE) {
        this.createSinglePlayer();
      } else if (gameMode === GAME_MODES.MULTI) {
        this.createMultiPlayers();
      } else {
        throw new Error(`Invalid game mode: ${gameMode}`);
      }
      
      this.isInitialized = true;
      
      Logger.info(`Player Manager initialized with ${gameMode} mode`);
      return true;
      
    } catch (error) {
      Logger.error('Failed to initialize Player Manager:', error);
      return false;
    }
  }

  /**
   * Create single player setup
   */
  createSinglePlayer() {
    try {
      this.players = [
        {
          id: 'player1',
          name: 'Player 1',
          score: 0,
          matches: 0,
          attempts: 0,
          isCurrentPlayer: true,
          isActive: true
        }
      ];
      
      this.currentPlayerIndex = 0;
      
      Logger.debug('Single player setup created');
      
    } catch (error) {
      Logger.error('Failed to create single player setup:', error);
      throw error;
    }
  }

  /**
   * Create multi-player setup
   */
  createMultiPlayers() {
    try {
      this.players = [
        {
          id: 'player1',
          name: 'Player 1',
          score: 0,
          matches: 0,
          attempts: 0,
          isCurrentPlayer: true,
          isActive: true
        },
        {
          id: 'player2',
          name: 'Player 2',
          score: 0,
          matches: 0,
          attempts: 0,
          isCurrentPlayer: false,
          isActive: true
        }
      ];
      
      this.currentPlayerIndex = 0;
      
      Logger.debug('Multi-player setup created');
      
    } catch (error) {
      Logger.error('Failed to create multi-player setup:', error);
      throw error;
    }
  }

  /**
   * Get current player
   */
  getCurrentPlayer() {
    try {
      if (this.players.length === 0) return null;
      
      return { ...this.players[this.currentPlayerIndex] };
      
    } catch (error) {
      Logger.error('Failed to get current player:', error);
      return null;
    }
  }

  /**
   * Get all players
   */
  getAllPlayers() {
    try {
      return this.players.map(player => ({ ...player }));
      
    } catch (error) {
      Logger.error('Failed to get all players:', error);
      return [];
    }
  }

  /**
   * Get player by ID
   */
  getPlayerById(playerId) {
    try {
      const player = this.players.find(p => p.id === playerId);
      return player ? { ...player } : null;
      
    } catch (error) {
      Logger.error('Failed to get player by ID:', error);
      return null;
    }
  }

  /**
   * Get player by index
   */
  getPlayerByIndex(index) {
    try {
      if (index < 0 || index >= this.players.length) return null;
      
      return { ...this.players[index] };
      
    } catch (error) {
      Logger.error('Failed to get player by index:', error);
      return null;
    }
  }

  /**
   * Start the first player's turn
   */
  startTurn() {
    try {
      if (this.players.length === 0) return;
      
      // Reset current player index
      this.currentPlayerIndex = 0;
      
      // Update player states
      this.players.forEach((player, index) => {
        player.isCurrentPlayer = index === 0;
      });
      
      Logger.debug(`Turn started: ${this.players[0].name}`);
      
    } catch (error) {
      Logger.error('Failed to start turn:', error);
    }
  }

  /**
   * Switch to next player's turn
   */
  switchTurn() {
    try {
      if (this.gameMode !== GAME_MODES.MULTI || this.players.length < 2) {
        Logger.debug('Not in multi-player mode or insufficient players');
        return;
      }
      
      // Update current player state
      this.players[this.currentPlayerIndex].isCurrentPlayer = false;
      
      // Move to next player
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      
      // Update new current player state
      this.players[this.currentPlayerIndex].isCurrentPlayer = true;
      
      Logger.debug(`Turn switched to: ${this.players[this.currentPlayerIndex].name}`);
      
    } catch (error) {
      Logger.error('Failed to switch turn:', error);
    }
  }

  /**
   * Add score to current player
   */
  addScore(score) {
    try {
      if (this.players.length === 0) return false;
      
      const currentPlayer = this.players[this.currentPlayerIndex];
      currentPlayer.score = Math.max(0, currentPlayer.score + score);
      
      Logger.debug(`Score added to ${currentPlayer.name}: ${score} (Total: ${currentPlayer.score})`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to add score:', error);
      return false;
    }
  }

  /**
   * Add score to specific player
   */
  addScoreToPlayer(playerId, score) {
    try {
      const player = this.players.find(p => p.id === playerId);
      if (!player) {
        Logger.warn(`Player not found: ${playerId}`);
        return false;
      }
      
      player.score = Math.max(0, player.score + score);
      
      Logger.debug(`Score added to ${player.name}: ${score} (Total: ${player.score})`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to add score to player:', error);
      return false;
    }
  }

  /**
   * Set score for current player
   */
  setScore(score) {
    try {
      if (this.players.length === 0) return false;
      
      const currentPlayer = this.players[this.currentPlayerIndex];
      currentPlayer.score = Math.max(0, score);
      
      Logger.debug(`Score set for ${currentPlayer.name}: ${score}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to set score:', error);
      return false;
    }
  }

  /**
   * Set score for specific player
   */
  setScoreForPlayer(playerId, score) {
    try {
      const player = this.players.find(p => p.id === playerId);
      if (!player) {
        Logger.warn(`Player not found: ${playerId}`);
        return false;
      }
      
      player.score = Math.max(0, score);
      
      Logger.debug(`Score set for ${player.name}: ${score}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to set score for player:', error);
      return false;
    }
  }

  /**
   * Add match to current player
   */
  addMatch() {
    try {
      if (this.players.length === 0) return false;
      
      const currentPlayer = this.players[this.currentPlayerIndex];
      currentPlayer.matches++;
      
      Logger.debug(`Match added to ${currentPlayer.name}: ${currentPlayer.matches}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to add match:', error);
      return false;
    }
  }

  /**
   * Add attempt to current player
   */
  addAttempt() {
    try {
      if (this.players.length === 0) return false;
      
      const currentPlayer = this.players[this.currentPlayerIndex];
      currentPlayer.attempts++;
      
      Logger.debug(`Attempt added to ${currentPlayer.name}: ${currentPlayer.attempts}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to add attempt:', error);
      return false;
    }
  }

  /**
   * Get player statistics
   */
  getPlayerStats(playerId = null) {
    try {
      if (playerId) {
        const player = this.players.find(p => p.id === playerId);
        if (!player) return null;
        
        return {
          id: player.id,
          name: player.name,
          score: player.score,
          matches: player.matches,
          attempts: player.attempts,
          isCurrentPlayer: player.isCurrentPlayer,
          isActive: player.isActive,
          efficiency: player.attempts > 0 ? (player.matches / player.attempts) : 0
        };
      }
      
      // Return stats for all players
      return this.players.map(player => ({
        id: player.id,
        name: player.name,
        score: player.score,
        matches: player.matches,
        attempts: player.attempts,
        isCurrentPlayer: player.isCurrentPlayer,
        isActive: player.isActive,
        efficiency: player.attempts > 0 ? (player.matches / player.attempts) : 0
      }));
      
    } catch (error) {
      Logger.error('Failed to get player stats:', error);
      return null;
    }
  }

  /**
   * Get current player stats
   */
  getCurrentPlayerStats() {
    try {
      if (this.players.length === 0) return null;
      
      return this.getPlayerStats(this.players[this.currentPlayerIndex].id);
      
    } catch (error) {
      Logger.error('Failed to get current player stats:', error);
      return null;
    }
  }

  /**
   * Get winner (player with highest score)
   */
  getWinner() {
    try {
      if (this.players.length === 0) return null;
      
      // Find player with highest score
      const winner = this.players.reduce((highest, current) => {
        return current.score > highest.score ? current : highest;
      });
      
      // Check for ties
      const tiedPlayers = this.players.filter(player => player.score === winner.score);
      
      if (tiedPlayers.length > 1) {
        // Return all tied players
        return tiedPlayers.map(player => ({ ...player }));
      }
      
      return { ...winner };
      
    } catch (error) {
      Logger.error('Failed to get winner:', error);
      return null;
    }
  }

  /**
   * Check if game is tied
   */
  isGameTied() {
    try {
      if (this.players.length < 2) return false;
      
      const scores = this.players.map(player => player.score);
      const uniqueScores = [...new Set(scores)];
      
      return uniqueScores.length === 1;
      
    } catch (error) {
      Logger.error('Failed to check if game is tied:', error);
      return false;
    }
  }

  /**
   * Get player ranking
   */
  getPlayerRanking() {
    try {
      if (this.players.length === 0) return [];
      
      // Create ranking based on score
      const ranking = this.players
        .map(player => ({ ...player }))
        .sort((a, b) => b.score - a.score);
      
      // Add rank to each player
      ranking.forEach((player, index) => {
        player.rank = index + 1;
      });
      
      return ranking;
      
    } catch (error) {
      Logger.error('Failed to get player ranking:', error);
      return [];
    }
  }

  /**
   * Update player name
   */
  updatePlayerName(playerId, newName) {
    try {
      const player = this.players.find(p => p.id === playerId);
      if (!player) {
        Logger.warn(`Player not found: ${playerId}`);
        return false;
      }
      
      const oldName = player.name;
      player.name = newName.trim() || oldName;
      
      Logger.debug(`Player name updated: ${oldName} -> ${player.name}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to update player name:', error);
      return false;
    }
  }

  /**
   * Deactivate player
   */
  deactivatePlayer(playerId) {
    try {
      const player = this.players.find(p => p.id === playerId);
      if (!player) {
        Logger.warn(`Player not found: ${playerId}`);
        return false;
      }
      
      player.isActive = false;
      
      // If deactivating current player, switch to next active player
      if (player.isCurrentPlayer) {
        this.switchToNextActivePlayer();
      }
      
      Logger.debug(`Player deactivated: ${player.name}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to deactivate player:', error);
      return false;
    }
  }

  /**
   * Activate player
   */
  activatePlayer(playerId) {
    try {
      const player = this.players.find(p => p.id === playerId);
      if (!player) {
        Logger.warn(`Player not found: ${playerId}`);
        return false;
      }
      
      player.isActive = true;
      
      Logger.debug(`Player activated: ${player.name}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to activate player:', error);
      return false;
    }
  }

  /**
   * Switch to next active player
   */
  switchToNextActivePlayer() {
    try {
      if (this.players.length === 0) return;
      
      // Find next active player
      let nextIndex = this.currentPlayerIndex;
      let attempts = 0;
      
      do {
        nextIndex = (nextIndex + 1) % this.players.length;
        attempts++;
        
        if (attempts > this.players.length) {
          Logger.warn('No active players found');
          return;
        }
      } while (!this.players[nextIndex].isActive);
      
      // Update current player state
      this.players[this.currentPlayerIndex].isCurrentPlayer = false;
      
      // Set new current player
      this.currentPlayerIndex = nextIndex;
      this.players[this.currentPlayerIndex].isCurrentPlayer = true;
      
      Logger.debug(`Switched to next active player: ${this.players[this.currentPlayerIndex].name}`);
      
    } catch (error) {
      Logger.error('Failed to switch to next active player:', error);
    }
  }

  /**
   * Reset all players
   */
  resetAllPlayers() {
    try {
      this.players.forEach(player => {
        player.score = 0;
        player.matches = 0;
        player.attempts = 0;
        player.isCurrentPlayer = false;
        player.isActive = true;
      });
      
      // Reset to first player
      this.currentPlayerIndex = 0;
      this.players[0].isCurrentPlayer = true;
      
      Logger.debug('All players reset');
      
    } catch (error) {
      Logger.error('Failed to reset all players:', error);
    }
  }

  /**
   * Get game summary
   */
  getGameSummary() {
    try {
      if (this.players.length === 0) return null;
      
      const summary = {
        gameMode: this.gameMode,
        totalPlayers: this.players.length,
        activePlayers: this.players.filter(p => p.isActive).length,
        currentPlayer: this.getCurrentPlayer(),
        players: this.getPlayerStats(),
        winner: this.getWinner(),
        isTied: this.isGameTied(),
        ranking: this.getPlayerRanking(),
        totalScore: this.players.reduce((sum, p) => sum + p.score, 0),
        totalMatches: this.players.reduce((sum, p) => sum + p.matches, 0),
        totalAttempts: this.players.reduce((sum, p) => sum + p.attempts, 0)
      };
      
      return summary;
      
    } catch (error) {
      Logger.error('Failed to get game summary:', error);
      return null;
    }
  }

  /**
   * Reset the player manager
   */
  reset() {
    try {
      this.players = [];
      this.currentPlayerIndex = 0;
      this.gameMode = GAME_MODES.SINGLE;
      this.isInitialized = false;
      
      Logger.info('Player Manager reset');
      
    } catch (error) {
      Logger.error('Failed to reset Player Manager:', error);
    }
  }

  /**
   * Clean up resources
   */
  destroy() {
    try {
      this.players = [];
      this.currentPlayerIndex = 0;
      this.gameMode = GAME_MODES.SINGLE;
      this.isInitialized = false;
      
      Logger.info('Player Manager destroyed');
      
    } catch (error) {
      Logger.error('Failed to destroy Player Manager:', error);
    }
  }
}
