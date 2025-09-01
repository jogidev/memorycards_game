# 🎮 Memory Cards Game

A modern, accessible, and feature-rich memory card game built with vanilla JavaScript, featuring company logos and a soothing color scheme suitable for both kids and adults.

## ✨ Features

- **🎯 Multiple Game Modes**: Single player and two-player competitive modes
- **🎴 Flexible Card Counts**: Choose from 8, 12, 16, or 20 cards
- **🎨 Soothing Color Scheme**: Professional design with accessibility in mind
- **📱 Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **♿ Accessibility Features**: Screen reader support, keyboard navigation, high contrast
- **🏆 Scoring System**: Time bonuses, perfect game rewards, and high score tracking
- **💾 Local Storage**: Saves game progress and statistics
- **🎭 Smooth Animations**: 3D card flip effects and smooth transitions
- **🔧 Modular Architecture**: Clean, maintainable ES6+ code structure

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome 80+, Firefox 75+, Safari 13+, Edge 80+)
- Local web server (for ES6 modules support)

### Local Development Setup

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd memorycards_game
   ```

2. **Start a local web server**
   
   **Option A: Using Python (if installed)**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   ```
   
   **Option B: Using Node.js (if installed)**
   ```bash
   npx http-server -p 8000
   ```
   
   **Option C: Using PHP (if installed)**
   ```bash
   php -S localhost:8000
   ```

3. **Open your browser**
   ```
   http://localhost:8000
   ```

4. **Test the game**
   - Open `test.html` first to verify everything works
   - Then play the main game at `index.html`

## 🧪 Testing

### Automated Test Suite
Open `test.html` in your browser to run the comprehensive test suite:

- ✅ **File Structure Test**: Verifies all required files exist
- ✅ **CSS Loading Test**: Checks CSS imports and variables
- ✅ **JavaScript Module Test**: Validates ES6 module loading
- ✅ **Game Integration Test**: Tests game initialization
- ✅ **Live Game Test**: Loads the actual game in an iframe

### Manual Testing Checklist
- [ ] Game menu loads correctly
- [ ] Mode selection works (Single/Two Player)
- [ ] Card count selection works (8, 12, 16, 20)
- [ ] Cards flip smoothly with animations
- [ ] Matching logic works correctly
- [ ] Scoring system functions properly
- [ ] Timer displays and updates
- [ ] Pause/Resume functionality
- [ ] Game restart works
- [ ] High scores are saved
- [ ] Responsive design on different screen sizes
- [ ] Keyboard navigation works
- [ ] Screen reader compatibility

## 🏗️ Project Structure

```
memorycards_game/
├── index.html                 # Main game HTML file
├── test.html                  # Test suite for validation
├── css/                       # Stylesheets
│   ├── main.css              # Main CSS file with imports
│   ├── base/                 # Base styles
│   │   ├── variables.css     # CSS custom properties
│   │   ├── reset.css         # CSS reset/normalize
│   │   ├── typography.css    # Typography styles
│   │   └── utilities.css     # Utility classes
│   ├── components/           # Component styles
│   │   ├── cards.css         # Card component styles
│   │   └── buttons.css       # Button component styles
│   ├── layouts/              # Layout styles
│   │   ├── header.css        # Header layout
│   │   ├── game-board.css    # Game board layout
│   │   ├── game-menu.css     # Menu layout
│   │   └── footer.css        # Footer layout
│   ├── animations/           # Animation styles
│   └── responsive/           # Responsive design styles
├── js/                       # JavaScript modules
│   ├── main.js              # Main application entry point
│   ├── components/           # UI components
│   │   └── Card.js          # Card component class
│   ├── modules/              # Game logic modules
│   │   ├── GameEngine.js    # Main game engine
│   │   ├── CardManager.js   # Card management
│   │   ├── ScoreManager.js  # Scoring system
│   │   ├── PlayerManager.js # Player management
│   │   └── AnimationManager.js # Animation handling
│   └── utils/                # Utility functions
│       ├── constants.js      # Game constants
│       └── helpers.js        # Helper utilities
├── assets/                   # Game assets
│   ├── logos/               # Company logo images
│   ├── sounds/              # Audio files
│   └── icons/               # UI icons
└── docs/                     # Documentation
```

## 🎮 How to Play

### Game Rules
1. **Objective**: Find all matching pairs of company logos
2. **Gameplay**: Click on cards to reveal logos, find matching pairs
3. **Scoring**: 
   - Match: +10 points
   - Mismatch: -1 point
   - Time bonus: Faster completion = higher score
   - Perfect game bonus: +50 points
4. **Winning**: Complete all pairs to win

### Controls
- **Mouse/Touch**: Click/tap cards to flip
- **Keyboard**: 
  - `Escape`: Pause/Resume game
  - `R`: Restart game
  - `M`: Return to menu
  - `Tab`: Navigate between elements
  - `Enter/Space`: Activate selected element

### Game Modes
- **Single Player**: Beat your own high score
- **Two Players**: Take turns, highest score wins

## 🔧 Configuration

### Game Settings
Edit `js/utils/constants.js` to customize:

```javascript
export const GAME_CONFIG = {
  MIN_CARDS: 8,                    // Minimum cards
  MAX_CARDS: 20,                   // Maximum cards
  DEFAULT_CARDS: 12,               // Default card count
  CARD_REVEAL_DELAY: 1000,        // Time cards stay visible
  MATCH_ANIMATION_DURATION: 600,   // Match animation duration
  FLIP_ANIMATION_DURATION: 350,    // Flip animation duration
};

export const SCORING = {
  MATCH_BONUS: 10,                // Points for match
  TIME_BONUS_MULTIPLIER: 0.1,     // Time bonus multiplier
  ATTEMPT_PENALTY: -1,            // Penalty for mismatch
  PERFECT_GAME_BONUS: 50,         // Perfect game bonus
};
```

### Color Scheme
Customize colors in `css/base/variables.css`:

```css
:root {
  --primary-blue: #4A90E2;         /* Primary brand color */
  --accent-orange: #FF9F43;        /* Accent color */
  --neutral-100: #F8F9FA;          /* Light background */
  --neutral-900: #212529;          /* Dark text */
}
```

## 🚀 Deployment

### Local Testing
1. Use a local web server (see Quick Start section)
2. Test on multiple browsers and devices
3. Run the test suite to verify functionality

### Web Hosting
1. **Upload files** to your web hosting provider
2. **Ensure HTTPS** for ES6 module support
3. **Test thoroughly** on the live site

### AWS S3 Static Hosting (Recommended)
1. **Create S3 bucket** with public read access
2. **Upload all files** maintaining directory structure
3. **Configure bucket** for static website hosting
4. **Set index.html** as default document
5. **Enable CORS** if needed for cross-origin requests

```bash
# AWS CLI commands (optional)
aws s3 sync . s3://your-bucket-name --exclude "*.git/*" --exclude "test.html"
aws s3 website s3://your-bucket-name --index-document index.html
```

### AWS Lambda (Serverless)
For serverless deployment, you can use AWS Lambda with API Gateway:

1. **Create Lambda function** for game logic (if needed)
2. **Set up API Gateway** for REST endpoints
3. **Configure CORS** for cross-origin requests
4. **Deploy static files** to S3 or CloudFront

## 🐛 Troubleshooting

### Common Issues

**Game won't load**
- Check browser console for errors
- Ensure you're using a local web server (not file:// protocol)
- Verify all files are in correct locations

**Cards not flipping**
- Check if JavaScript modules are loading
- Verify browser supports ES6 modules
- Check console for import errors

**Styling issues**
- Verify CSS files are loading
- Check for CSS syntax errors
- Ensure CSS variables are defined

**Performance issues**
- Check browser performance tools
- Verify animations are hardware accelerated
- Monitor memory usage in dev tools

### Debug Mode
Enable debug mode in `js/utils/constants.js`:

```javascript
export const DEBUG_CONFIG = {
  ENABLED: true,                   // Enable debug mode
  LOG_LEVEL: 'debug',              // Log level: debug, info, warn, error
  SHOW_PERFORMANCE: true,          // Show performance metrics
  SHOW_STATE_CHANGES: true,        // Log state changes
};
```

## 📱 Browser Support

- **Chrome**: 80+ ✅
- **Firefox**: 75+ ✅
- **Safari**: 13+ ✅
- **Edge**: 80+ ✅
- **Internet Explorer**: ❌ (No ES6 module support)

## 🎨 Customization

### Adding New Cards
1. Add logo images to `assets/logos/`
2. Update `js/utils/constants.js` COMPANY_LOGOS array
3. Ensure image URLs are accessible

### Modifying Game Logic
1. Edit `js/modules/GameEngine.js` for core game changes
2. Modify `js/components/Card.js` for card behavior
3. Update `js/modules/ScoreManager.js` for scoring changes

### Styling Changes
1. Modify `css/base/variables.css` for theme changes
2. Edit component-specific CSS files
3. Add new animations in `css/animations/`

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Test thoroughly**
5. **Submit a pull request**

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Company logos are placeholders - replace with actual logos
- Color scheme inspired by modern design principles
- Accessibility features based on WCAG 2.1 guidelines
- Animation techniques from modern web standards

## 📞 Support

If you encounter issues or have questions:

1. **Check the troubleshooting section** above
2. **Run the test suite** to identify problems
3. **Check browser console** for error messages
4. **Verify file structure** matches the project layout
5. **Test with different browsers** to isolate issues

---

**Happy Gaming! 🎮✨**
