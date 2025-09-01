/**
 * Card Manager Module
 * Manages the creation, layout, and state of memory cards
 */

import { Card } from '../components/Card.js';
import { COMPANY_LOGOS, CARD_STATES } from '../utils/constants.js';
import { Logger, Random } from '../utils/helpers.js';

export class CardManager {
  constructor() {
    this.cards = [];
    this.cardsContainer = null;
    this.cardCount = 0;
    this.isInitialized = false;
    
    Logger.info('Card Manager initialized');
  }

  /**
   * Initialize the card manager
   */
  initialize(cardCount) {
    try {
      this.cardCount = cardCount;
      this.cardsContainer = document.getElementById('cards-container');
      
      if (!this.cardsContainer) {
        throw new Error('Cards container not found');
      }
      
      // Clear existing cards
      this.clearCards();
      
      // Create and setup cards
      this.createCards();
      this.setupCardLayout();
      
      this.isInitialized = true;
      
      Logger.info(`Card Manager initialized with ${cardCount} cards`);
      return true;
      
    } catch (error) {
      Logger.error('Failed to initialize Card Manager:', error);
      return false;
    }
  }

  /**
   * Create memory cards
   */
  createCards() {
    try {
      // Calculate how many unique logos we need
      const uniqueLogosNeeded = this.cardCount / 2;
      
      if (uniqueLogosNeeded > COMPANY_LOGOS.length) {
        throw new Error(`Not enough company logos. Need ${uniqueLogosNeeded}, have ${COMPANY_LOGOS.length}`);
      }
      
      // Select random logos for this game
      const selectedLogos = Random.shuffle(COMPANY_LOGOS).slice(0, uniqueLogosNeeded);
      
      // Create pairs of cards
      const cardPairs = [];
      selectedLogos.forEach(logo => {
        // Create two cards with the same logo
        const card1 = new Card(`${logo.id}_1`, logo, cardPairs.length);
        const card2 = new Card(`${logo.id}_2`, logo, cardPairs.length + 1);
        
        cardPairs.push(card1, card2);
      });
      
      // Shuffle the cards
      this.cards = Random.shuffle(cardPairs);
      
      // Add cards to DOM
      this.addCardsToDOM();
      
      Logger.info(`Created ${this.cards.length} cards with ${uniqueLogosNeeded} unique logos`);
      
    } catch (error) {
      Logger.error('Failed to create cards:', error);
      throw error;
    }
  }

  /**
   * Add cards to the DOM
   */
  addCardsToDOM() {
    try {
      if (!this.cardsContainer) {
        throw new Error('Cards container not found');
      }
      
      // Clear existing content
      this.cardsContainer.innerHTML = '';
      
      // Add each card to the container
      this.cards.forEach(card => {
        this.cardsContainer.appendChild(card.element);
      });
      
      // Set the data attribute for CSS grid layout
      this.cardsContainer.setAttribute('data-cards', this.cardCount);
      
      Logger.debug(`Added ${this.cards.length} cards to DOM`);
      
    } catch (error) {
      Logger.error('Failed to add cards to DOM:', error);
      throw error;
    }
  }

  /**
   * Setup card layout
   */
  setupCardLayout() {
    try {
      if (!this.cardsContainer) return;
      
      // The CSS will handle the grid layout based on the data-cards attribute
      // This method can be used for additional layout customization if needed
      
      Logger.debug('Card layout setup completed');
      
    } catch (error) {
      Logger.error('Failed to setup card layout:', error);
    }
  }

  /**
   * Get all cards
   */
  getAllCards() {
    return [...this.cards];
  }

  /**
   * Get card by ID
   */
  getCardById(id) {
    return this.cards.find(card => card.id === id);
  }

  /**
   * Get card by index
   */
  getCardByIndex(index) {
    return this.cards[index];
  }

  /**
   * Get revealed cards
   */
  getRevealedCards() {
    return this.cards.filter(card => card.state === CARD_STATES.REVEALED);
  }

  /**
   * Get matched cards
   */
  getMatchedCards() {
    return this.cards.filter(card => card.state === CARD_STATES.MATCHED);
  }

  /**
   * Get hidden cards
   */
  getHiddenCards() {
    return this.cards.filter(card => card.state === CARD_STATES.HIDDEN);
  }

  /**
   * Get disabled cards
   */
  getDisabledCards() {
    return this.cards.filter(card => card.state === CARD_STATES.DISABLED);
  }

  /**
   * Enable all cards
   */
  enableAllCards() {
    try {
      this.cards.forEach(card => {
        if (card.state !== CARD_STATES.MATCHED) {
          card.enable();
        }
      });
      
      Logger.debug('All cards enabled');
      
    } catch (error) {
      Logger.error('Failed to enable all cards:', error);
    }
  }

  /**
   * Disable all cards
   */
  disableAllCards() {
    try {
      this.cards.forEach(card => {
        card.disable();
      });
      
      Logger.debug('All cards disabled');
      
    } catch (error) {
      Logger.error('Failed to disable all cards:', error);
    }
  }

  /**
   * Enable cards based on their state
   */
  enableCardsByState() {
    try {
      this.cards.forEach(card => {
        if (card.state === CARD_STATES.DISABLED && !card.isMatched) {
          card.enable();
        }
      });
      
      Logger.debug('Cards enabled based on state');
      
    } catch (error) {
      Logger.error('Failed to enable cards by state:', error);
    }
  }

  /**
   * Reset all cards
   */
  resetAllCards() {
    try {
      this.cards.forEach(card => {
        card.reset();
      });
      
      Logger.debug('All cards reset');
      
    } catch (error) {
      Logger.error('Failed to reset all cards:', error);
    }
  }

  /**
   * Shuffle cards
   */
  shuffleCards() {
    try {
      // Shuffle the card order
      this.cards = Random.shuffle(this.cards);
      
      // Update indices
      this.cards.forEach((card, index) => {
        card.index = index;
        if (card.element) {
          card.element.setAttribute('data-index', index);
        }
      });
      
      // Re-add to DOM to reflect new order
      this.addCardsToDOM();
      
      Logger.debug('Cards shuffled');
      
    } catch (error) {
      Logger.error('Failed to shuffle cards:', error);
    }
  }

  /**
   * Check if all cards are matched
   */
  areAllCardsMatched() {
    return this.cards.every(card => card.isMatched);
  }

  /**
   * Get card statistics
   */
  getCardStats() {
    try {
      const total = this.cards.length;
      const matched = this.getMatchedCards().length;
      const revealed = this.getRevealedCards().length;
      const hidden = this.getHiddenCards().length;
      const disabled = this.getDisabledCards().length;
      
      return {
        total,
        matched,
        revealed,
        hidden,
        disabled,
        progress: (matched / total) * 100
      };
      
    } catch (error) {
      Logger.error('Failed to get card stats:', error);
      return null;
    }
  }

  /**
   * Highlight cards by logo ID
   */
  highlightCardsByLogo(logoId) {
    try {
      this.cards.forEach(card => {
        if (card.logo.id === logoId) {
          // Add highlight class or animation
          card.element.classList.add('highlight');
          
          // Remove highlight after animation
          setTimeout(() => {
            card.element.classList.remove('highlight');
          }, 1000);
        }
      });
      
      Logger.debug(`Highlighted cards with logo: ${logoId}`);
      
    } catch (error) {
      Logger.error('Failed to highlight cards:', error);
    }
  }

  /**
   * Get card layout information
   */
  getCardLayoutInfo() {
    try {
      if (!this.cardsContainer) return null;
      
      const rect = this.cardsContainer.getBoundingClientRect();
      const cardElements = this.cardsContainer.querySelectorAll('.memory-card');
      
      const layoutInfo = {
        containerWidth: rect.width,
        containerHeight: rect.height,
        cardCount: this.cardCount,
        gridColumns: this.getGridColumns(),
        gridRows: this.getGridRows(),
        cardPositions: []
      };
      
      // Get positions of all cards
      cardElements.forEach((cardElement, index) => {
        const cardRect = cardElement.getBoundingClientRect();
        layoutInfo.cardPositions.push({
          index,
          x: cardRect.left - rect.left,
          y: cardRect.top - rect.top,
          width: cardRect.width,
          height: cardRect.height
        });
      });
      
      return layoutInfo;
      
    } catch (error) {
      Logger.error('Failed to get card layout info:', error);
      return null;
    }
  }

  /**
   * Get grid columns based on card count
   */
  getGridColumns() {
    switch (this.cardCount) {
      case 8:
      case 12:
      case 16:
        return 4;
      case 20:
        return 5;
      default:
        return 4;
    }
  }

  /**
   * Get grid rows based on card count
   */
  getGridRows() {
    return Math.ceil(this.cardCount / this.getGridColumns());
  }

  /**
   * Check if cards are in viewport
   */
  checkCardsInViewport() {
    try {
      const viewportCards = this.cards.filter(card => card.isInViewport());
      Logger.debug(`${viewportCards.length} cards are in viewport`);
      return viewportCards;
      
    } catch (error) {
      Logger.error('Failed to check cards in viewport:', error);
      return [];
    }
  }

  /**
   * Focus first card for keyboard navigation
   */
  focusFirstCard() {
    try {
      const firstCard = this.cards.find(card => !card.isDisabled && !card.isMatched);
      if (firstCard) {
        firstCard.focus();
        Logger.debug('First card focused');
      }
      
    } catch (error) {
      Logger.error('Failed to focus first card:', error);
    }
  }

  /**
   * Focus next card for keyboard navigation
   */
  focusNextCard(currentCard) {
    try {
      const currentIndex = this.cards.indexOf(currentCard);
      if (currentIndex === -1) return;
      
      // Find next focusable card
      for (let i = currentIndex + 1; i < this.cards.length; i++) {
        const card = this.cards[i];
        if (!card.isDisabled && !card.isMatched) {
          card.focus();
          Logger.debug(`Next card focused: ${card.logo.name}`);
          return;
        }
      }
      
      // If no next card found, wrap to first
      this.focusFirstCard();
      
    } catch (error) {
      Logger.error('Failed to focus next card:', error);
    }
  }

  /**
   * Focus previous card for keyboard navigation
   */
  focusPreviousCard(currentCard) {
    try {
      const currentIndex = this.cards.indexOf(currentCard);
      if (currentIndex === -1) return;
      
      // Find previous focusable card
      for (let i = currentIndex - 1; i >= 0; i--) {
        const card = this.cards[i];
        if (!card.isDisabled && !card.isMatched) {
          card.focus();
          Logger.debug(`Previous card focused: ${card.logo.name}`);
          return;
        }
      }
      
      // If no previous card found, wrap to last
      const lastCard = this.cards.findLast(card => !card.isDisabled && !card.isMatched);
      if (lastCard) {
        lastCard.focus();
      }
      
    } catch (error) {
      Logger.error('Failed to focus previous card:', error);
    }
  }

  /**
   * Clear all cards
   */
  clearCards() {
    try {
      // Destroy all card instances
      this.cards.forEach(card => {
        card.destroy();
      });
      
      // Clear array
      this.cards = [];
      
      // Clear container
      if (this.cardsContainer) {
        this.cardsContainer.innerHTML = '';
      }
      
      this.isInitialized = false;
      
      Logger.debug('All cards cleared');
      
    } catch (error) {
      Logger.error('Failed to clear cards:', error);
    }
  }

  /**
   * Reset the card manager
   */
  reset() {
    try {
      this.clearCards();
      this.cardCount = 0;
      Logger.info('Card Manager reset');
      
    } catch (error) {
      Logger.error('Failed to reset Card Manager:', error);
    }
  }

  /**
   * Clean up resources
   */
  destroy() {
    try {
      this.clearCards();
      this.cardsContainer = null;
      Logger.info('Card Manager destroyed');
      
    } catch (error) {
      Logger.error('Failed to destroy Card Manager:', error);
    }
  }
}
