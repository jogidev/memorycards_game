/**
 * Animation Manager Module
 * Manages game animations, transitions, and visual effects
 */

import { Logger, PerformanceMonitor } from '../utils/helpers.js';
import { GAME_CONFIG, ANIMATION_CLASSES } from '../utils/constants.js';

export class AnimationManager {
  constructor() {
    this.animations = new Map();
    this.isInitialized = false;
    this.performanceMonitor = new PerformanceMonitor();
    
    // Animation state
    this.isAnimating = false;
    this.animationQueue = [];
    this.currentAnimation = null;
    
    // Performance settings
    this.targetFPS = 60;
    this.frameTime = 1000 / this.targetFPS;
    this.lastFrameTime = 0;
    
    // Animation callbacks
    this.onAnimationStart = null;
    this.onAnimationComplete = null;
    this.onAnimationError = null;
    
    Logger.info('Animation Manager initialized');
  }

  /**
   * Initialize the animation manager
   */
  initialize() {
    try {
      // Setup animation loop
      this.setupAnimationLoop();
      
      // Register default animations
      this.registerDefaultAnimations();
      
      this.isInitialized = true;
      
      Logger.info('Animation Manager initialized successfully');
      return true;
      
    } catch (error) {
      Logger.error('Failed to initialize Animation Manager:', error);
      return false;
    }
  }

  /**
   * Setup animation loop
   */
  setupAnimationLoop() {
    try {
      // Use requestAnimationFrame for smooth animations
      if (typeof requestAnimationFrame !== 'undefined') {
        this.animate = this.animate.bind(this);
        this.lastFrameTime = performance.now();
        requestAnimationFrame(this.animate);
      } else {
        Logger.warn('requestAnimationFrame not supported, falling back to setTimeout');
        this.animate = this.animate.bind(this);
        this.lastFrameTime = Date.now();
        setTimeout(this.animate, this.frameTime);
      }
      
      Logger.debug('Animation loop setup completed');
      
    } catch (error) {
      Logger.error('Failed to setup animation loop:', error);
      throw error;
    }
  }

  /**
   * Main animation loop
   */
  animate(currentTime) {
    try {
      // Calculate delta time
      const deltaTime = currentTime - this.lastFrameTime;
      
      // Check if enough time has passed for next frame
      if (deltaTime >= this.frameTime) {
        this.lastFrameTime = currentTime - (deltaTime % this.frameTime);
        
        // Process animation queue
        this.processAnimationQueue();
        
        // Update current animation
        if (this.currentAnimation) {
          this.updateCurrentAnimation(deltaTime);
        }
      }
      
      // Continue animation loop
      if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(this.animate);
      } else {
        setTimeout(this.animate, this.frameTime);
      }
      
    } catch (error) {
      Logger.error('Error in animation loop:', error);
      
      // Continue animation loop even if there's an error
      if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(this.animate);
      } else {
        setTimeout(this.animate, this.frameTime);
      }
    }
  }

  /**
   * Process animation queue
   */
  processAnimationQueue() {
    try {
      if (this.animationQueue.length === 0 || this.isAnimating) return;
      
      // Get next animation from queue
      const nextAnimation = this.animationQueue.shift();
      
      if (nextAnimation && nextAnimation.element) {
        this.startAnimation(nextAnimation);
      }
      
    } catch (error) {
      Logger.error('Failed to process animation queue:', error);
    }
  }

  /**
   * Start an animation
   */
  startAnimation(animation) {
    try {
      if (!animation || !animation.element) {
        Logger.warn('Invalid animation data');
        return false;
      }
      
      this.isAnimating = true;
      this.currentAnimation = animation;
      
      // Mark start time
      animation.startTime = performance.now();
      
      // Add animation class to element
      if (animation.element.classList) {
        animation.element.classList.add(animation.className);
      }
      
      // Trigger animation start callback
      if (this.onAnimationStart) {
        this.onAnimationStart(animation);
      }
      
      Logger.debug(`Animation started: ${animation.type} on ${animation.element.tagName}`);
      
      return true;
      
    } catch (error) {
      Logger.error('Failed to start animation:', error);
      this.handleAnimationError(animation, error);
      return false;
    }
  }

  /**
   * Update current animation
   */
  updateCurrentAnimation(deltaTime) {
    try {
      if (!this.currentAnimation) return;
      
      const animation = this.currentAnimation;
      const elapsed = performance.now() - animation.startTime;
      const progress = Math.min(elapsed / animation.duration, 1);
      
      // Update animation progress
      animation.progress = progress;
      
      // Apply animation update
      if (animation.update && typeof animation.update === 'function') {
        animation.update(progress, animation);
      }
      
      // Check if animation is complete
      if (progress >= 1) {
        this.completeAnimation(animation);
      }
      
    } catch (error) {
      Logger.error('Failed to update current animation:', error);
      this.handleAnimationError(this.currentAnimation, error);
    }
  }

  /**
   * Complete an animation
   */
  completeAnimation(animation) {
    try {
      if (!animation) return;
      
      // Remove animation class
      if (animation.element && animation.element.classList) {
        animation.element.classList.remove(animation.className);
      }
      
      // Trigger animation complete callback
      if (this.onAnimationComplete) {
        this.onAnimationComplete(animation);
      }
      
      // Execute completion callback if provided
      if (animation.onComplete && typeof animation.onComplete === 'function') {
        animation.onComplete(animation);
      }
      
      // Clean up
      this.currentAnimation = null;
      this.isAnimating = false;
      
      Logger.debug(`Animation completed: ${animation.type}`);
      
    } catch (error) {
      Logger.error('Failed to complete animation:', error);
      this.handleAnimationError(animation, error);
    }
  }

  /**
   * Handle animation error
   */
  handleAnimationError(animation, error) {
    try {
      // Remove animation class
      if (animation && animation.element && animation.element.classList) {
        animation.element.classList.remove(animation.className);
      }
      
      // Trigger error callback
      if (this.onAnimationError) {
        this.onAnimationError(animation, error);
      }
      
      // Clean up
      this.currentAnimation = null;
      this.isAnimating = false;
      
      Logger.error(`Animation error: ${error.message}`);
      
    } catch (cleanupError) {
      Logger.error('Failed to handle animation error cleanup:', cleanupError);
    }
  }

  /**
   * Add animation to queue
   */
  addToQueue(animation) {
    try {
      if (!animation || !animation.element) {
        Logger.warn('Invalid animation data for queue');
        return false;
      }
      
      // Set default values
      animation.duration = animation.duration || GAME_CONFIG.FLIP_ANIMATION_DURATION;
      animation.className = animation.className || ANIMATION_CLASSES.FLIPPING;
      animation.progress = 0;
      
      // Add to queue
      this.animationQueue.push(animation);
      
      Logger.debug(`Animation queued: ${animation.type}`);
      return true;
      
    } catch (error) {
      Logger.error('Failed to add animation to queue:', error);
      return false;
    }
  }

  /**
   * Play animation immediately
   */
  play(animation) {
    try {
      if (!animation || !animation.element) {
        Logger.warn('Invalid animation data');
        return false;
      }
      
      // Set default values
      animation.duration = animation.duration || GAME_CONFIG.FLIP_ANIMATION_DURATION;
      animation.className = animation.className || ANIMATION_CLASSES.FLIPPING;
      animation.progress = 0;
      
      // Start immediately if no other animation is running
      if (!this.isAnimating) {
        return this.startAnimation(animation);
      } else {
        // Add to queue
        return this.addToQueue(animation);
      }
      
    } catch (error) {
      Logger.error('Failed to play animation:', error);
      return false;
    }
  }

  /**
   * Stop current animation
   */
  stop() {
    try {
      if (this.currentAnimation) {
        // Remove animation class
        if (this.currentAnimation.element && this.currentAnimation.element.classList) {
          this.currentAnimation.element.classList.remove(this.currentAnimation.className);
        }
        
        // Execute stop callback if provided
        if (this.currentAnimation.onStop && typeof this.currentAnimation.onStop === 'function') {
          this.currentAnimation.onStop(this.currentAnimation);
        }
        
        // Clean up
        this.currentAnimation = null;
        this.isAnimating = false;
        
        Logger.debug('Current animation stopped');
      }
      
    } catch (error) {
      Logger.error('Failed to stop animation:', error);
    }
  }

  /**
   * Clear animation queue
   */
  clearQueue() {
    try {
      this.animationQueue = [];
      Logger.debug('Animation queue cleared');
      
    } catch (error) {
      Logger.error('Failed to clear animation queue:', error);
    }
  }

  /**
   * Register default animations
   */
  registerDefaultAnimations() {
    try {
      // Card flip animation
      this.registerAnimation('cardFlip', {
        className: ANIMATION_CLASSES.FLIPPING,
        duration: GAME_CONFIG.FLIP_ANIMATION_DURATION,
        update: (progress, animation) => {
          // Apply 3D flip effect
          if (animation.element) {
            const rotation = progress * 180;
            animation.element.style.transform = `rotateY(${rotation}deg)`;
          }
        }
      });
      
      // Card match animation
      this.registerAnimation('cardMatch', {
        className: ANIMATION_CLASSES.MATCHING,
        duration: GAME_CONFIG.MATCH_ANIMATION_DURATION,
        update: (progress, animation) => {
          // Apply scale and glow effect
          if (animation.element) {
            const scale = 1 + (progress * 0.1);
            const opacity = 0.8 + (progress * 0.2);
            animation.element.style.transform = `scale(${scale})`;
            animation.element.style.opacity = opacity;
          }
        }
      });
      
      // Card mismatch animation
      this.registerAnimation('cardMismatch', {
        className: ANIMATION_CLASSES.MISMATCH,
        duration: GAME_CONFIG.MISMATCH_ANIMATION_DURATION,
        update: (progress, animation) => {
          // Apply shake effect
          if (animation.element) {
            const shake = Math.sin(progress * 20) * (1 - progress) * 5;
            animation.element.style.transform = `translateX(${shake}px)`;
          }
        }
      });
      
      // Fade in animation
      this.registerAnimation('fadeIn', {
        className: 'fade-in',
        duration: 300,
        update: (progress, animation) => {
          if (animation.element) {
            animation.element.style.opacity = progress;
          }
        }
      });
      
      // Fade out animation
      this.registerAnimation('fadeOut', {
        className: 'fade-out',
        duration: 300,
        update: (progress, animation) => {
          if (animation.element) {
            animation.element.style.opacity = 1 - progress;
          }
        }
      });
      
      // Slide in from left
      this.registerAnimation('slideInLeft', {
        className: 'slide-in-left',
        duration: 400,
        update: (progress, animation) => {
          if (animation.element) {
            const translateX = (1 - progress) * -100;
            animation.element.style.transform = `translateX(${translateX}%)`;
          }
        }
      });
      
      // Slide in from right
      this.registerAnimation('slideInRight', {
        className: 'slide-in-right',
        duration: 400,
        update: (progress, animation) => {
          if (animation.element) {
            const translateX = (1 - progress) * 100;
            animation.element.style.transform = `translateX(${translateX}%)`;
          }
        }
      });
      
      // Bounce animation
      this.registerAnimation('bounce', {
        className: 'bounce',
        duration: 600,
        update: (progress, animation) => {
          if (animation.element) {
            const bounce = Math.sin(progress * Math.PI * 4) * (1 - progress) * 20;
            animation.element.style.transform = `translateY(${bounce}px)`;
          }
        }
      });
      
      Logger.debug('Default animations registered');
      
    } catch (error) {
      Logger.error('Failed to register default animations:', error);
    }
  }

  /**
   * Register a custom animation
   */
  registerAnimation(name, config) {
    try {
      if (!name || !config) {
        Logger.warn('Invalid animation registration data');
        return false;
      }
      
      this.animations.set(name, config);
      Logger.debug(`Animation registered: ${name}`);
      return true;
      
    } catch (error) {
      Logger.error('Failed to register animation:', error);
      return false;
    }
  }

  /**
   * Get registered animation
   */
  getAnimation(name) {
    try {
      return this.animations.get(name);
      
    } catch (error) {
      Logger.error('Failed to get animation:', error);
      return null;
    }
  }

  /**
   * Create animation instance
   */
  createAnimation(type, element, options = {}) {
    try {
      const baseAnimation = this.getAnimation(type);
      if (!baseAnimation) {
        Logger.warn(`Animation type not found: ${type}`);
        return null;
      }
      
      // Merge base animation with options
      const animation = {
        ...baseAnimation,
        ...options,
        type,
        element,
        startTime: 0,
        progress: 0
      };
      
      return animation;
      
    } catch (error) {
      Logger.error('Failed to create animation:', error);
      return null;
    }
  }

  /**
   * Play animation by type
   */
  playByType(type, element, options = {}) {
    try {
      const animation = this.createAnimation(type, element, options);
      if (!animation) return false;
      
      return this.play(animation);
      
    } catch (error) {
      Logger.error('Failed to play animation by type:', error);
      return false;
    }
  }

  /**
   * Chain multiple animations
   */
  chain(animations) {
    try {
      if (!Array.isArray(animations) || animations.length === 0) {
        Logger.warn('Invalid animation chain data');
        return false;
      }
      
      // Set up chain callbacks
      for (let i = 0; i < animations.length - 1; i++) {
        const currentAnimation = animations[i];
        const nextAnimation = animations[i + 1];
        
        currentAnimation.onComplete = () => {
          this.play(nextAnimation);
        };
      }
      
      // Start first animation
      if (animations.length > 0) {
        return this.play(animations[0]);
      }
      
      return false;
      
    } catch (error) {
      Logger.error('Failed to chain animations:', error);
      return false;
    }
  }

  /**
   * Set animation callbacks
   */
  setCallbacks(callbacks) {
    try {
      if (callbacks.onAnimationStart) {
        this.onAnimationStart = callbacks.onAnimationStart;
      }
      
      if (callbacks.onAnimationComplete) {
        this.onAnimationComplete = callbacks.onAnimationComplete;
      }
      
      if (callbacks.onAnimationError) {
        this.onAnimationError = callbacks.onAnimationError;
      }
      
      Logger.debug('Animation callbacks set');
      
    } catch (error) {
      Logger.error('Failed to set animation callbacks:', error);
    }
  }

  /**
   * Get animation statistics
   */
  getStats() {
    try {
      return {
        isAnimating: this.isAnimating,
        queueLength: this.animationQueue.length,
        registeredAnimations: this.animations.size,
        currentAnimation: this.currentAnimation ? this.currentAnimation.type : null,
        targetFPS: this.targetFPS,
        frameTime: this.frameTime
      };
      
    } catch (error) {
      Logger.error('Failed to get animation stats:', error);
      return null;
    }
  }

  /**
   * Reset the animation manager
   */
  reset() {
    try {
      this.stop();
      this.clearQueue();
      this.currentAnimation = null;
      this.isAnimating = false;
      
      Logger.info('Animation Manager reset');
      
    } catch (error) {
      Logger.error('Failed to reset Animation Manager:', error);
    }
  }

  /**
   * Clean up resources
   */
  destroy() {
    try {
      this.stop();
      this.clearQueue();
      this.animations.clear();
      this.currentAnimation = null;
      this.isAnimating = false;
      
      // Clear callbacks
      this.onAnimationStart = null;
      this.onAnimationComplete = null;
      this.onAnimationError = null;
      
      Logger.info('Animation Manager destroyed');
      
    } catch (error) {
      Logger.error('Failed to destroy Animation Manager:', error);
    }
  }
}
