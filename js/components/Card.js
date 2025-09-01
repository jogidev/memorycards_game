/**
 * Card Component Class
 * Represents a single memory card in the game
 */

import { CARD_STATES, ANIMATION_CLASSES, GAME_CONFIG } from '../utils/constants.js';
import { Logger, DOMUtils } from '../utils/helpers.js';

export class Card {
  constructor(id, logo, index) {
    this.id = id;
    this.logo = logo;
    this.index = index;
    this.state = CARD_STATES.HIDDEN;
    this.isFlipped = false;
    this.isMatched = false;
    this.isDisabled = false;
    this.element = null;
    this.frontElement = null;
    this.backElement = null;
    this.imageElement = null;
    
    this.createCardElement();
    this.setupEventListeners();
  }

  /**
   * Create the card DOM element
   */
  createCardElement() {
    // Create main card container
    this.element = DOMUtils.createElement('div', {
      className: 'memory-card',
      'data-card-id': this.id,
      'data-index': this.index,
      'aria-label': `Card ${this.index + 1}, ${this.logo.name}`,
      role: 'button',
      tabindex: '0'
    });

    // Create card inner container
    const cardInner = DOMUtils.createElement('div', {
      className: 'card-inner'
    });

    // Create card front (logo side)
    this.frontElement = DOMUtils.createElement('div', {
      className: 'card-front'
    });

    // Create logo image
    this.imageElement = DOMUtils.createElement('img', {
      src: this.logo.url,
      alt: `${this.logo.name} logo`,
      loading: 'lazy'
    });

    // Create card back (pattern side)
    this.backElement = DOMUtils.createElement('div', {
      className: 'card-back'
    });

    // Assemble the card
    this.frontElement.appendChild(this.imageElement);
    cardInner.appendChild(this.frontElement);
    cardInner.appendChild(this.backElement);
    this.element.appendChild(cardInner);

    // Set initial state
    this.updateVisualState();
  }

  /**
   * Setup event listeners for the card
   */
  setupEventListeners() {
    // Click event
    this.element.addEventListener('click', this.handleClick.bind(this));
    
    // Keyboard events for accessibility
    this.element.addEventListener('keydown', this.handleKeydown.bind(this));
    
    // Touch events for mobile
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this));
    
    // Image load events
    this.imageElement.addEventListener('load', this.handleImageLoad.bind(this));
    this.imageElement.addEventListener('error', this.handleImageError.bind(this));
  }

  /**
   * Handle card click
   */
  handleClick(event) {
    event.preventDefault();
    event.stopPropagation();
    
    if (this.canFlip()) {
      this.flip();
      // Emit custom event for game logic
      this.element.dispatchEvent(new CustomEvent('cardFlip', {
        detail: { card: this },
        bubbles: true
      }));
    }
  }

  /**
   * Handle keyboard events for accessibility
   */
  handleKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.handleClick(event);
    }
  }

  /**
   * Handle touch events for mobile
   */
  handleTouchStart(event) {
    // Prevent double-tap zoom on mobile
    event.preventDefault();
  }

  /**
   * Handle image load success
   */
  handleImageLoad() {
    this.element.classList.remove(ANIMATION_CLASSES.LOADING);
    Logger.debug(`Card image loaded: ${this.logo.name}`);
  }

  /**
   * Handle image load error
   */
  handleImageError() {
    this.element.classList.add(ANIMATION_CLASSES.ERROR);
    this.state = CARD_STATES.ERROR;
    Logger.warn(`Failed to load card image: ${this.logo.name}`);
  }

  /**
   * Check if the card can be flipped
   */
  canFlip() {
    return !this.isDisabled && 
           !this.isMatched && 
           this.state !== CARD_STATES.REVEALED &&
           this.state !== CARD_STATES.LOADING &&
           this.state !== CARD_STATES.ERROR;
  }

  /**
   * Flip the card to reveal
   */
  flip() {
    if (!this.canFlip()) {
      Logger.warn(`Cannot flip card ${this.id}: ${this.state}`);
      return false;
    }

    this.isFlipped = true;
    this.state = CARD_STATES.REVEALED;
    
    // Add flipping animation class
    this.element.classList.add(ANIMATION_CLASSES.FLIPPING);
    
    // Update visual state
    this.updateVisualState();
    
    // Remove animation class after animation completes
    setTimeout(() => {
      this.element.classList.remove(ANIMATION_CLASSES.FLIPPING);
    }, GAME_CONFIG.FLIP_ANIMATION_DURATION);

    Logger.debug(`Card flipped: ${this.logo.name}`);
    return true;
  }

  /**
   * Flip the card back to hidden
   */
  flipBack() {
    if (this.state !== CARD_STATES.REVEALED) {
      Logger.warn(`Cannot flip back card ${this.id}: ${this.state}`);
      return false;
    }

    this.isFlipped = false;
    this.state = CARD_STATES.HIDDEN;
    
    // Add flipping animation class
    this.element.classList.add(ANIMATION_CLASSES.FLIPPING);
    
    // Update visual state
    this.updateVisualState();
    
    // Remove animation class after animation completes
    setTimeout(() => {
      this.element.classList.remove(ANIMATION_CLASSES.FLIPPING);
    }, GAME_CONFIG.FLIP_ANIMATION_DURATION);

    Logger.debug(`Card flipped back: ${this.logo.name}`);
    return true;
  }

  /**
   * Mark the card as matched
   */
  match() {
    this.isMatched = true;
    this.state = CARD_STATES.MATCHED;
    
    // Add matching animation class
    this.element.classList.add(ANIMATION_CLASSES.MATCHING);
    
    // Update visual state
    this.updateVisualState();
    
    // Remove animation class after animation completes
    setTimeout(() => {
      this.element.classList.remove(ANIMATION_CLASSES.MATCHING);
    }, GAME_CONFIG.MATCH_ANIMATION_DURATION);

    Logger.debug(`Card matched: ${this.logo.name}`);
  }

  /**
   * Mark the card as mismatched (temporary state)
   */
  mismatch() {
    if (this.state !== CARD_STATES.REVEALED) {
      Logger.warn(`Cannot mark card ${this.id} as mismatch: ${this.state}`);
      return false;
    }

    // Add mismatch animation class
    this.element.classList.add(ANIMATION_CLASSES.MISMATCH);
    
    // Remove animation class after animation completes
    setTimeout(() => {
      this.element.classList.remove(ANIMATION_CLASSES.MISMATCH);
    }, GAME_CONFIG.MISMATCH_ANIMATION_DURATION);

    Logger.debug(`Card mismatch: ${this.logo.name}`);
    return true;
  }

  /**
   * Disable the card (prevent interaction)
   */
  disable() {
    this.isDisabled = true;
    this.state = CARD_STATES.DISABLED;
    this.updateVisualState();
    Logger.debug(`Card disabled: ${this.logo.name}`);
  }

  /**
   * Enable the card (allow interaction)
   */
  enable() {
    this.isDisabled = false;
    if (this.isMatched) {
      this.state = CARD_STATES.MATCHED;
    } else if (this.isFlipped) {
      this.state = CARD_STATES.REVEALED;
    } else {
      this.state = CARD_STATES.HIDDEN;
    }
    this.updateVisualState();
    Logger.debug(`Card enabled: ${this.logo.name}`);
  }

  /**
   * Set loading state
   */
  setLoading() {
    this.state = CARD_STATES.LOADING;
    this.element.classList.add(ANIMATION_CLASSES.LOADING);
    Logger.debug(`Card loading: ${this.logo.name}`);
  }

  /**
   * Update the visual state of the card
   */
  updateVisualState() {
    // Remove all state classes
    this.element.classList.remove(
      'flipped',
      'matched',
      'disabled',
      'loading',
      'error'
    );

    // Add appropriate state class
    switch (this.state) {
      case CARD_STATES.REVEALED:
        this.element.classList.add('flipped');
        break;
      case CARD_STATES.MATCHED:
        this.element.classList.add('matched');
        break;
      case CARD_STATES.DISABLED:
        this.element.classList.add('disabled');
        break;
      case CARD_STATES.LOADING:
        this.element.classList.add('loading');
        break;
      case CARD_STATES.ERROR:
        this.element.classList.add('error');
        break;
    }

    // Update ARIA attributes
    this.updateAriaAttributes();
  }

  /**
   * Update ARIA attributes for accessibility
   */
  updateAriaAttributes() {
    let ariaLabel = `Card ${this.index + 1}`;
    let ariaPressed = 'false';
    let ariaDisabled = 'false';

    switch (this.state) {
      case CARD_STATES.REVEALED:
        ariaLabel += `, ${this.logo.name} (revealed)`;
        ariaPressed = 'true';
        break;
      case CARD_STATES.MATCHED:
        ariaLabel += `, ${this.logo.name} (matched)`;
        ariaPressed = 'true';
        ariaDisabled = 'true';
        break;
      case CARD_STATES.DISABLED:
        ariaLabel += `, ${this.logo.name} (disabled)`;
        ariaDisabled = 'true';
        break;
      case CARD_STATES.LOADING:
        ariaLabel += `, ${this.logo.name} (loading)`;
        ariaDisabled = 'true';
        break;
      case CARD_STATES.ERROR:
        ariaLabel += `, ${this.logo.name} (error)`;
        ariaDisabled = 'true';
        break;
      default:
        ariaLabel += `, ${this.logo.name} (hidden)`;
    }

    this.element.setAttribute('aria-label', ariaLabel);
    this.element.setAttribute('aria-pressed', ariaPressed);
    this.element.setAttribute('aria-disabled', ariaDisabled);
  }

  /**
   * Reset the card to initial state
   */
  reset() {
    this.isFlipped = false;
    this.isMatched = false;
    this.isDisabled = false;
    this.state = CARD_STATES.HIDDEN;
    
    // Remove all animation classes
    this.element.classList.remove(
      ANIMATION_CLASSES.FLIPPING,
      ANIMATION_CLASSES.MATCHING,
      ANIMATION_CLASSES.MISMATCH,
      ANIMATION_CLASSES.LOADING,
      ANIMATION_CLASSES.ERROR
    );
    
    this.updateVisualState();
    Logger.debug(`Card reset: ${this.logo.name}`);
  }

  /**
   * Get card data for serialization
   */
  toJSON() {
    return {
      id: this.id,
      logo: this.logo,
      index: this.index,
      state: this.state,
      isFlipped: this.isFlipped,
      isMatched: this.isMatched,
      isDisabled: this.isDisabled
    };
  }

  /**
   * Update card from serialized data
   */
  fromJSON(data) {
    this.state = data.state;
    this.isFlipped = data.isFlipped;
    this.isMatched = data.isMatched;
    this.isDisabled = data.isDisabled;
    this.updateVisualState();
  }

  /**
   * Clean up event listeners
   */
  destroy() {
    // Remove event listeners
    this.element.removeEventListener('click', this.handleClick);
    this.element.removeEventListener('keydown', this.handleKeydown);
    this.element.removeEventListener('touchstart', this.handleTouchStart);
    this.imageElement.removeEventListener('load', this.handleImageLoad);
    this.imageElement.removeEventListener('error', this.handleImageError);
    
    // Remove from DOM
    if (this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    
    // Clear references
    this.element = null;
    this.frontElement = null;
    this.backElement = null;
    this.imageElement = null;
    
    Logger.debug(`Card destroyed: ${this.logo.name}`);
  }

  /**
   * Get card dimensions
   */
  getDimensions() {
    if (this.element) {
      const rect = this.element.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left
      };
    }
    return null;
  }

  /**
   * Check if card is in viewport
   */
  isInViewport() {
    return DOMUtils.isInViewport(this.element);
  }

  /**
   * Focus the card for keyboard navigation
   */
  focus() {
    if (this.element && !this.isDisabled) {
      this.element.focus();
    }
  }

  /**
   * Blur the card
   */
  blur() {
    if (this.element) {
      this.element.blur();
    }
  }
}
