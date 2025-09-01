/**
 * Score Manager Module
 * Manages game scoring, high scores, and statistics
 */

import { STORAGE_KEYS, SCORING } from '../utils/constants.js';
import { Logger, StorageUtils } from '../utils/helpers.js';

export class ScoreManager {
  constructor() {
    this.currentScore = 0;
    this.highScores = [];
    this.gameStats = {
      gamesPlayed: 0,
      totalScore: 0,
      averageScore: 0,
      bestTime: null,
      perfectGames: 0,
      totalAttempts: 0,
      averageAttempts: 0
    };
    
    this.isInitialized = false;
    
    Logger.info('Score Manager initialized');
  }

  /**
   * Initialize the score manager
   */
  initialize() {
    try {
      // Load saved data from localStorage
      this.loadHighScores();
      this.loadGameStats();
      
      this.isInitialized = true;
      
      Logger.info('Score Manager initialized successfully');
      return true;
      
    } catch (error) {
      Logger.error('Failed to initialize Score Manager:', error);
      return false;
    }
  }

  /**
   * Add points to current score
   */
  addScore(points) {
    try {
      const oldScore = this.currentScore;
      this.currentScore = Math.max(0, this.currentScore + points);
      
      Logger.debug(`Score updated: ${oldScore} + ${points} = ${this.currentScore}`);
      
      return this.currentScore;
      
    } catch (error) {
      Logger.error('Failed to add score:', error);
      return this.currentScore;
    }
  }

  /**
   * Set current score
   */
  setScore(score) {
    try {
      this.currentScore = Math.max(0, score);
      Logger.debug(`Score set to: ${this.currentScore}`);
      
      return this.currentScore;
      
    } catch (error) {
      Logger.error('Failed to set score:', error);
      return this.currentScore;
    }
  }

  /**
   * Get current score
   */
  getCurrentScore() {
    return this.currentScore;
  }

  /**
   * Reset current score
   */
  resetScore() {
    try {
      this.currentScore = 0;
      Logger.debug('Score reset to 0');
      
    } catch (error) {
      Logger.error('Failed to reset score:', error);
    }
  }

  /**
   * Update high score
   */
  updateHighScore(score) {
    try {
      if (score <= 0) {
        Logger.debug('Score too low to be a high score');
        return false;
      }
      
      const isNewHighScore = this.isNewHighScore(score);
      
      if (isNewHighScore) {
        // Add new high score
        const newHighScore = {
          score: score,
          date: new Date().toISOString(),
          timestamp: Date.now()
        };
        
        this.highScores.push(newHighScore);
        
        // Sort by score (highest first)
        this.highScores.sort((a, b) => b.score - a.score);
        
        // Keep only top 10 scores
        this.highScores = this.highScores.slice(0, 10);
        
        // Save to localStorage
        this.saveHighScores();
        
        Logger.info(`New high score achieved: ${score}`);
        return true;
        
      } else {
        Logger.debug(`Score ${score} is not a new high score`);
        return false;
      }
      
    } catch (error) {
      Logger.error('Failed to update high score:', error);
      return false;
    }
  }

  /**
   * Check if score is a new high score
   */
  isNewHighScore(score) {
    try {
      if (this.highScores.length === 0) return true;
      
      // Check if score is higher than the lowest high score
      const lowestHighScore = Math.min(...this.highScores.map(hs => hs.score));
      return score > lowestHighScore;
      
    } catch (error) {
      Logger.error('Failed to check if score is new high score:', error);
      return false;
    }
  }

  /**
   * Get high scores
   */
  getHighScores(limit = 10) {
    try {
      return this.highScores.slice(0, limit);
      
    } catch (error) {
      Logger.error('Failed to get high scores:', error);
      return [];
    }
  }

  /**
   * Get highest score
   */
  getHighestScore() {
    try {
      if (this.highScores.length === 0) return 0;
      return this.highScores[0].score;
      
    } catch (error) {
      Logger.error('Failed to get highest score:', error);
      return 0;
    }
  }

  /**
   * Get average high score
   */
  getAverageHighScore() {
    try {
      if (this.highScores.length === 0) return 0;
      
      const totalScore = this.highScores.reduce((sum, hs) => sum + hs.score, 0);
      return Math.round(totalScore / this.highScores.length);
      
    } catch (error) {
      Logger.error('Failed to get average high score:', error);
      return 0;
    }
  }

  /**
   * Update game statistics
   */
  updateGameStats(gameData) {
    try {
      const {
        score,
        duration,
        attempts,
        isPerfect = false,
        cardCount
      } = gameData;
      
      // Update basic stats
      this.gameStats.gamesPlayed++;
      this.gameStats.totalScore += score;
      this.gameStats.totalAttempts += attempts;
      
      // Update average score
      this.gameStats.averageScore = Math.round(
        this.gameStats.totalScore / this.gameStats.gamesPlayed
      );
      
      // Update average attempts
      this.gameStats.averageAttempts = Math.round(
        this.gameStats.totalAttempts / this.gameStats.gamesPlayed
      );
      
      // Update best time
      if (!this.gameStats.bestTime || duration < this.gameStats.bestTime) {
        this.gameStats.bestTime = duration;
      }
      
      // Update perfect games count
      if (isPerfect) {
        this.gameStats.perfectGames++;
      }
      
      // Save updated stats
      this.saveGameStats();
      
      Logger.info('Game statistics updated');
      
    } catch (error) {
      Logger.error('Failed to update game stats:', error);
    }
  }

  /**
   * Get game statistics
   */
  getGameStats() {
    return { ...this.gameStats };
  }

  /**
   * Calculate score based on game performance
   */
  calculateScore(gameData) {
    try {
      const {
        matchedPairs,
        totalPairs,
        attempts,
        duration,
        cardCount
      } = gameData;
      
      let score = 0;
      
      // Base score for matched pairs
      score += matchedPairs * SCORING.MATCH_BONUS;
      
      // Penalty for attempts (more attempts = lower score)
      const attemptPenalty = Math.max(0, attempts - totalPairs) * Math.abs(SCORING.ATTEMPT_PENALTY);
      score -= attemptPenalty;
      
      // Time bonus (faster completion = higher score)
      const timeBonus = Math.max(0, Math.floor(duration * SCORING.TIME_BONUS_MULTIPLIER));
      score += timeBonus;
      
      // Perfect game bonus
      if (attempts === totalPairs) {
        score += SCORING.PERFECT_GAME_BONUS;
      }
      
      // Ensure score is not negative
      score = Math.max(0, score);
      
      Logger.debug(`Score calculated: ${score} (pairs: ${matchedPairs}, attempts: ${attempts}, time: ${duration}ms)`);
      
      return score;
      
    } catch (error) {
      Logger.error('Failed to calculate score:', error);
      return 0;
    }
  }

  /**
   * Get score breakdown
   */
  getScoreBreakdown(gameData) {
    try {
      const {
        matchedPairs,
        totalPairs,
        attempts,
        duration,
        cardCount
      } = gameData;
      
      const breakdown = {
        baseScore: matchedPairs * SCORING.MATCH_BONUS,
        attemptPenalty: Math.max(0, attempts - totalPairs) * Math.abs(SCORING.ATTEMPT_PENALTY),
        timeBonus: Math.max(0, Math.floor(duration * SCORING.TIME_BONUS_MULTIPLIER)),
        perfectGameBonus: attempts === totalPairs ? SCORING.PERFECT_GAME_BONUS : 0,
        total: 0
      };
      
      breakdown.total = breakdown.baseScore - breakdown.attemptPenalty + breakdown.timeBonus + breakdown.perfectGameBonus;
      breakdown.total = Math.max(0, breakdown.total);
      
      return breakdown;
      
    } catch (error) {
      Logger.error('Failed to get score breakdown:', error);
      return null;
    }
  }

  /**
   * Get score rank
   */
  getScoreRank(score) {
    try {
      if (this.highScores.length === 0) return 1;
      
      // Find position in high scores
      for (let i = 0; i < this.highScores.length; i++) {
        if (score >= this.highScores[i].score) {
          return i + 1;
        }
      }
      
      // If score is lower than all high scores
      return this.highScores.length + 1;
      
    } catch (error) {
      Logger.error('Failed to get score rank:', error);
      return null;
    }
  }

  /**
   * Get score percentile
   */
  getScorePercentile(score) {
    try {
      if (this.highScores.length === 0) return 100;
      
      const rank = this.getScoreRank(score);
      const percentile = Math.round(((this.highScores.length - rank + 1) / this.highScores.length) * 100);
      
      return Math.max(1, Math.min(100, percentile));
      
    } catch (error) {
      Logger.error('Failed to get score percentile:', error);
      return null;
    }
  }

  /**
   * Get performance rating
   */
  getPerformanceRating(gameData) {
    try {
      const {
        matchedPairs,
        totalPairs,
        attempts,
        duration,
        cardCount
      } = gameData;
      
      let rating = 'Beginner';
      let points = 0;
      
      // Calculate efficiency (attempts vs pairs)
      const efficiency = totalPairs / attempts;
      if (efficiency >= 1.0) points += 3; // Perfect
      else if (efficiency >= 0.8) points += 2; // Good
      else if (efficiency >= 0.6) points += 1; // Fair
      
      // Calculate speed (time per pair)
      const timePerPair = duration / totalPairs;
      if (timePerPair <= 5000) points += 3; // Very fast
      else if (timePerPair <= 10000) points += 2; // Fast
      else if (timePerPair <= 20000) points += 1; // Normal
      
      // Determine rating based on points
      if (points >= 5) rating = 'Master';
      else if (points >= 4) rating = 'Expert';
      else if (points >= 3) rating = 'Advanced';
      else if (points >= 2) rating = 'Intermediate';
      else if (points >= 1) rating = 'Beginner+';
      else rating = 'Beginner';
      
      return {
        rating,
        points,
        efficiency: Math.round(efficiency * 100) / 100,
        timePerPair: Math.round(timePerPair)
      };
      
    } catch (error) {
      Logger.error('Failed to get performance rating:', error);
      return null;
    }
  }

  /**
   * Load high scores from localStorage
   */
  loadHighScores() {
    try {
      if (!StorageUtils.isAvailable()) {
        Logger.warn('localStorage not available, using default high scores');
        return;
      }
      
      const savedScores = StorageUtils.load(STORAGE_KEYS.HIGH_SCORES, []);
      
      if (Array.isArray(savedScores)) {
        this.highScores = savedScores;
        Logger.debug(`Loaded ${this.highScores.length} high scores from localStorage`);
      } else {
        Logger.warn('Invalid high scores format in localStorage');
        this.highScores = [];
      }
      
    } catch (error) {
      Logger.error('Failed to load high scores:', error);
      this.highScores = [];
    }
  }

  /**
   * Save high scores to localStorage
   */
  saveHighScores() {
    try {
      if (!StorageUtils.isAvailable()) {
        Logger.warn('localStorage not available, cannot save high scores');
        return false;
      }
      
      const success = StorageUtils.save(STORAGE_KEYS.HIGH_SCORES, this.highScores);
      
      if (success) {
        Logger.debug('High scores saved to localStorage');
        return true;
      } else {
        Logger.warn('Failed to save high scores to localStorage');
        return false;
      }
      
    } catch (error) {
      Logger.error('Failed to save high scores:', error);
      return false;
    }
  }

  /**
   * Load game statistics from localStorage
   */
  loadGameStats() {
    try {
      if (!StorageUtils.isAvailable()) {
        Logger.warn('localStorage not available, using default game stats');
        return;
      }
      
      const savedStats = StorageUtils.load(STORAGE_KEYS.GAME_STATS, null);
      
      if (savedStats && typeof savedStats === 'object') {
        this.gameStats = { ...this.gameStats, ...savedStats };
        Logger.debug('Game statistics loaded from localStorage');
      } else {
        Logger.debug('No saved game statistics found, using defaults');
      }
      
    } catch (error) {
      Logger.error('Failed to load game stats:', error);
    }
  }

  /**
   * Save game statistics to localStorage
   */
  saveGameStats() {
    try {
      if (!StorageUtils.isAvailable()) {
        Logger.warn('localStorage not available, cannot save game stats');
        return false;
      }
      
      const success = StorageUtils.save(STORAGE_KEYS.GAME_STATS, this.gameStats);
      
      if (success) {
        Logger.debug('Game statistics saved to localStorage');
        return true;
      } else {
        Logger.warn('Failed to save game stats to localStorage');
        return false;
      }
      
    } catch (error) {
      Logger.error('Failed to save game stats:', error);
      return false;
    }
  }

  /**
   * Clear all data
   */
  clearAllData() {
    try {
      // Clear high scores
      this.highScores = [];
      
      // Reset game stats
      this.gameStats = {
        gamesPlayed: 0,
        totalScore: 0,
        averageScore: 0,
        bestTime: null,
        perfectGames: 0,
        totalAttempts: 0,
        averageAttempts: 0
      };
      
      // Clear localStorage
      if (StorageUtils.isAvailable()) {
        StorageUtils.remove(STORAGE_KEYS.HIGH_SCORES);
        StorageUtils.remove(STORAGE_KEYS.GAME_STATS);
      }
      
      Logger.info('All score data cleared');
      
    } catch (error) {
      Logger.error('Failed to clear all data:', error);
    }
  }

  /**
   * Export data
   */
  exportData() {
    try {
      const exportData = {
        highScores: this.highScores,
        gameStats: this.gameStats,
        exportDate: new Date().toISOString(),
        version: '1.0'
      };
      
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      // Create download link
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `memory-game-scores-${new Date().toISOString().split('T')[0]}.json`;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      URL.revokeObjectURL(url);
      
      Logger.info('Score data exported successfully');
      return true;
      
    } catch (error) {
      Logger.error('Failed to export data:', error);
      return false;
    }
  }

  /**
   * Import data
   */
  importData(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.highScores || !data.gameStats) {
        throw new Error('Invalid data format');
      }
      
      // Validate data structure
      if (!Array.isArray(data.highScores)) {
        throw new Error('Invalid high scores format');
      }
      
      // Import high scores
      this.highScores = data.highScores;
      
      // Import game stats
      this.gameStats = { ...this.gameStats, ...data.gameStats };
      
      // Save imported data
      this.saveHighScores();
      this.saveGameStats();
      
      Logger.info('Score data imported successfully');
      return true;
      
    } catch (error) {
      Logger.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * Reset the score manager
   */
  reset() {
    try {
      this.currentScore = 0;
      this.highScores = [];
      this.gameStats = {
        gamesPlayed: 0,
        totalScore: 0,
        averageScore: 0,
        bestTime: null,
        perfectGames: 0,
        totalAttempts: 0,
        averageAttempts: 0
      };
      
      Logger.info('Score Manager reset');
      
    } catch (error) {
      Logger.error('Failed to reset Score Manager:', error);
    }
  }

  /**
   * Clean up resources
   */
  destroy() {
    try {
      // Save any pending data
      this.saveHighScores();
      this.saveGameStats();
      
      Logger.info('Score Manager destroyed');
      
    } catch (error) {
      Logger.error('Failed to destroy Score Manager:', error);
    }
  }
}
