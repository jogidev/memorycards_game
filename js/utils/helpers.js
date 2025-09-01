/**
 * Utility Helper Functions
 */

import { DEBUG_CONFIG } from './constants.js';

/**
 * Logger utility with different log levels
 */
export class Logger {
  static debug(message, ...args) {
    if (DEBUG_CONFIG.ENABLED && DEBUG_CONFIG.LOG_LEVEL === 'debug') {
      console.debug(`[DEBUG] ${message}`, ...args);
    }
  }

  static info(message, ...args) {
    if (DEBUG_CONFIG.ENABLED && ['debug', 'info'].includes(DEBUG_CONFIG.LOG_LEVEL)) {
      console.info(`[INFO] ${message}`, ...args);
    }
  }

  static warn(message, ...args) {
    if (DEBUG_CONFIG.ENABLED && ['debug', 'info', 'warn'].includes(DEBUG_CONFIG.LOG_LEVEL)) {
      console.warn(`[WARN] ${message}`, ...args);
    }
  }

  static error(message, ...args) {
    if (DEBUG_CONFIG.ENABLED) {
      console.error(`[ERROR] ${message}`, ...args);
    }
  }
}

/**
 * Performance measurement utility
 */
export class PerformanceMonitor {
  constructor() {
    this.marks = new Map();
    this.measures = new Map();
  }

  mark(name) {
    if (DEBUG_CONFIG.SHOW_PERFORMANCE) {
      performance.mark(name);
      this.marks.set(name, performance.now());
    }
  }

  measure(name, startMark, endMark) {
    if (DEBUG_CONFIG.SHOW_PERFORMANCE) {
      try {
        const measure = performance.measure(name, startMark, endMark);
        this.measures.set(name, measure.duration);
        Logger.debug(`Performance measure '${name}': ${measure.duration.toFixed(2)}ms`);
        return measure.duration;
      } catch (error) {
        Logger.warn(`Failed to measure performance: ${error.message}`);
        return 0;
      }
    }
    return 0;
  }

  getMeasure(name) {
    return this.measures.get(name) || 0;
  }

  clear() {
    if (DEBUG_CONFIG.SHOW_PERFORMANCE) {
      performance.clearMarks();
      performance.clearMeasures();
      this.marks.clear();
      this.measures.clear();
    }
  }
}

/**
 * Debounce utility function
 */
export function debounce(func, wait, immediate = false) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func(...args);
  };
}

/**
 * Throttle utility function
 */
export function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Random number generator utilities
 */
export class Random {
  /**
   * Generate a random integer between min and max (inclusive)
   */
  static int(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Generate a random float between min and max
   */
  static float(min, max) {
    return Math.random() * (max - min) + min;
  }

  /**
   * Shuffle an array using Fisher-Yates algorithm
   */
  static shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Pick a random element from an array
   */
  static choice(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Generate a random boolean with given probability
   */
  static boolean(probability = 0.5) {
    return Math.random() < probability;
  }
}

/**
 * Array utility functions
 */
export class ArrayUtils {
  /**
   * Check if two arrays have the same elements (order doesn't matter)
   */
  static equals(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;
    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();
    return sorted1.every((val, index) => val === sorted2[index]);
  }

  /**
   * Remove duplicates from an array
   */
  static unique(array) {
    return [...new Set(array)];
  }

  /**
   * Group array elements by a key function
   */
  static groupBy(array, keyFunc) {
    return array.reduce((groups, item) => {
      const key = keyFunc(item);
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
      return groups;
    }, {});
  }

  /**
   * Chunk an array into smaller arrays
   */
  static chunk(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Find the index of an object in an array by property value
   */
  static findIndexBy(array, property, value) {
    return array.findIndex(item => item[property] === value);
  }

  /**
   * Remove an item from an array by property value
   */
  static removeBy(array, property, value) {
    const index = this.findIndexBy(array, property, value);
    if (index > -1) {
      array.splice(index, 1);
      return true;
    }
    return false;
  }
}

/**
 * Object utility functions
 */
export class ObjectUtils {
  /**
   * Deep clone an object
   */
  static deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj.getTime());
    if (obj instanceof Array) return obj.map(item => this.deepClone(item));
    if (typeof obj === 'object') {
      const cloned = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = this.deepClone(obj[key]);
        }
      }
      return cloned;
    }
  }

  /**
   * Merge multiple objects
   */
  static merge(...objects) {
    return objects.reduce((result, obj) => {
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
            result[key] = this.merge(result[key] || {}, obj[key]);
          } else {
            result[key] = obj[key];
          }
        }
      }
      return result;
    }, {});
  }

  /**
   * Pick specific properties from an object
   */
  static pick(obj, keys) {
    return keys.reduce((result, key) => {
      if (obj.hasOwnProperty(key)) {
        result[key] = obj[key];
      }
      return result;
    }, {});
  }

  /**
   * Omit specific properties from an object
   */
  static omit(obj, keys) {
    return Object.keys(obj).reduce((result, key) => {
      if (!keys.includes(key)) {
        result[key] = obj[key];
      }
      return result;
    }, {});
  }

  /**
   * Check if an object is empty
   */
  static isEmpty(obj) {
    if (obj === null || obj === undefined) return true;
    if (Array.isArray(obj) || typeof obj === 'string') return obj.length === 0;
    return Object.keys(obj).length === 0;
  }
}

/**
 * String utility functions
 */
export class StringUtils {
  /**
   * Capitalize first letter of a string
   */
  static capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Convert string to title case
   */
  static titleCase(str) {
    return str.replace(/\w\S*/g, txt => 
      txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  }

  /**
   * Generate a random string
   */
  static random(length = 8) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Truncate a string to specified length
   */
  static truncate(str, length, suffix = '...') {
    if (str.length <= length) return str;
    return str.substring(0, length - suffix.length) + suffix;
  }

  /**
   * Check if string is a valid email
   */
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

/**
 * Number utility functions
 */
export class NumberUtils {
  /**
   * Format a number with commas
   */
  static formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /**
   * Round a number to specified decimal places
   */
  static round(num, decimals = 2) {
    return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
  }

  /**
   * Check if a number is between two values
   */
  static isBetween(num, min, max, inclusive = true) {
    if (inclusive) {
      return num >= min && num <= max;
    }
    return num > min && num < max;
  }

  /**
   * Clamp a number between min and max values
   */
  static clamp(num, min, max) {
    return Math.min(Math.max(num, min), max);
  }

  /**
   * Convert bytes to human readable format
   */
  static formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}

/**
 * Date utility functions
 */
export class DateUtils {
  /**
   * Format a date to readable string
   */
  static formatDate(date, format = 'YYYY-MM-DD') {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  }

  /**
   * Get relative time (e.g., "2 hours ago")
   */
  static getRelativeTime(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (seconds > 0) return `${seconds} second${seconds > 1 ? 's' : ''} ago`;
    return 'just now';
  }

  /**
   * Check if a date is today
   */
  static isToday(date) {
    const today = new Date();
    const d = new Date(date);
    return d.getDate() === today.getDate() &&
           d.getMonth() === today.getMonth() &&
           d.getFullYear() === today.getFullYear();
  }
}

/**
 * DOM utility functions
 */
export class DOMUtils {
  /**
   * Create a DOM element with attributes and content
   */
  static createElement(tag, attributes = {}, content = '') {
    const element = document.createElement(tag);
    
    // Set attributes
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'textContent') {
        element.textContent = value;
      } else if (key === 'innerHTML') {
        element.innerHTML = value;
      } else {
        element.setAttribute(key, value);
      }
    });

    // Set content
    if (content) {
      if (typeof content === 'string') {
        element.textContent = content;
      } else if (content instanceof Node) {
        element.appendChild(content);
      } else if (Array.isArray(content)) {
        content.forEach(item => {
          if (item instanceof Node) {
            element.appendChild(item);
          } else {
            element.appendChild(document.createTextNode(String(item)));
          }
        });
      }
    }

    return element;
  }

  /**
   * Add event listener with automatic cleanup
   */
  static addEventListener(element, event, handler, options = {}) {
    element.addEventListener(event, handler, options);
    return () => element.removeEventListener(event, handler, options);
  }

  /**
   * Remove all child elements from a parent
   */
  static clearChildren(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  }

  /**
   * Check if an element is in viewport
   */
  static isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  }

  /**
   * Smooth scroll to element
   */
  static scrollToElement(element, offset = 0) {
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }
}

/**
 * Storage utility functions
 */
export class StorageUtils {
  /**
   * Save data to localStorage
   */
  static save(key, data) {
    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      Logger.error('Failed to save to localStorage:', error);
      return false;
    }
  }

  /**
   * Load data from localStorage
   */
  static load(key, defaultValue = null) {
    try {
      const serialized = localStorage.getItem(key);
      if (serialized === null) return defaultValue;
      return JSON.parse(serialized);
    } catch (error) {
      Logger.error('Failed to load from localStorage:', error);
      return defaultValue;
    }
  }

  /**
   * Remove data from localStorage
   */
  static remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      Logger.error('Failed to remove from localStorage:', error);
      return false;
    }
  }

  /**
   * Clear all localStorage data
   */
  static clear() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      Logger.error('Failed to clear localStorage:', error);
      return false;
    }
  }

  /**
   * Check if localStorage is available
   */
  static isAvailable() {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }
}

/**
 * Validation utility functions
 */
export class ValidationUtils {
  /**
   * Check if value is not null or undefined
   */
  static isDefined(value) {
    return value !== null && value !== undefined;
  }

  /**
   * Check if value is a valid number
   */
  static isNumber(value) {
    return typeof value === 'number' && !isNaN(value) && isFinite(value);
  }

  /**
   * Check if value is a valid string
   */
  static isString(value) {
    return typeof value === 'string';
  }

  /**
   * Check if value is a valid boolean
   */
  static isBoolean(value) {
    return typeof value === 'boolean';
  }

  /**
   * Check if value is a valid function
   */
  static isFunction(value) {
    return typeof value === 'function';
  }

  /**
   * Check if value is a valid object
   */
  static isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * Check if value is a valid array
   */
  static isArray(value) {
    return Array.isArray(value);
  }

  /**
   * Check if value is empty (null, undefined, empty string, empty array, empty object)
   */
  static isEmpty(value) {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
  }
}
