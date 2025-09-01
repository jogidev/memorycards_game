#!/usr/bin/env node

/**
 * 🧪 Memory Cards Game Validation Script
 * Validates file structure, syntax, and basic functionality
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
    log(`✅ ${message}`, 'green');
}

function logError(message) {
    log(`❌ ${message}`, 'red');
}

function logWarning(message) {
    log(`⚠️  ${message}`, 'yellow');
}

function logInfo(message) {
    log(`ℹ️  ${message}`, 'blue');
}

// Validation results
const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    total: 0
};

function updateResults(passed, warning = false) {
    results.total++;
    if (passed) {
        results.passed++;
    } else if (warning) {
        results.warnings++;
    } else {
        results.failed++;
    }
}

// Required file structure
const requiredFiles = [
    'index.html',
    'css/main.css',
    'js/main.js',
    'js/utils/constants.js',
    'js/utils/helpers.js',
    'js/components/Card.js',
    'js/modules/GameEngine.js',
    'js/modules/CardManager.js',
    'js/modules/ScoreManager.js',
    'js/modules/PlayerManager.js',
    'js/modules/AnimationManager.js'
];

// Required directories
const requiredDirs = [
    'css',
    'css/base',
    'css/components',
    'css/layouts',
    'js',
    'js/components',
    'js/modules',
    'js/utils',
    'assets',
    'assets/logos',
    'assets/sounds',
    'assets/icons'
];

// Test functions
function testFileStructure() {
    log('\n📁 Testing File Structure...', 'cyan');
    
    // Check required files
    for (const file of requiredFiles) {
        if (fs.existsSync(file)) {
            logSuccess(`File exists: ${file}`);
            updateResults(true);
        } else {
            logError(`File missing: ${file}`);
            updateResults(false);
        }
    }
    
    // Check required directories
    for (const dir of requiredDirs) {
        if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
            logSuccess(`Directory exists: ${dir}/`);
            updateResults(true);
        } else {
            logError(`Directory missing: ${dir}/`);
            updateResults(false);
        }
    }
}

function testFileSizes() {
    log('\n📏 Testing File Sizes...', 'cyan');
    
    const maxSizes = {
        'index.html': 50 * 1024,      // 50KB
        'css/main.css': 100 * 1024,   // 100KB
        'js/main.js': 200 * 1024,     // 200KB
        'js/utils/constants.js': 50 * 1024,   // 50KB
        'js/utils/helpers.js': 100 * 1024,    // 100KB
        'js/components/Card.js': 150 * 1024,  // 150KB
        'js/modules/GameEngine.js': 200 * 1024, // 200KB
    };
    
    for (const [file, maxSize] of Object.entries(maxSizes)) {
        if (fs.existsSync(file)) {
            const stats = fs.statSync(file);
            const sizeKB = (stats.size / 1024).toFixed(2);
            
            if (stats.size <= maxSize) {
                logSuccess(`${file}: ${sizeKB}KB (within limit)`);
                updateResults(true);
            } else {
                logWarning(`${file}: ${sizeKB}KB (exceeds ${(maxSize/1024).toFixed(0)}KB limit)`);
                updateResults(false, true);
            }
        }
    }
}

function testJavaScriptSyntax() {
    log('\n⚙️  Testing JavaScript Syntax...', 'cyan');
    
    const jsFiles = [
        'js/main.js',
        'js/utils/constants.js',
        'js/utils/helpers.js',
        'js/components/Card.js',
        'js/modules/GameEngine.js',
        'js/modules/CardManager.js',
        'js/modules/ScoreManager.js',
        'js/modules/PlayerManager.js',
        'js/modules/AnimationManager.js'
    ];
    
    for (const file of jsFiles) {
        if (fs.existsSync(file)) {
            try {
                const content = fs.readFileSync(file, 'utf8');
                
                // Basic syntax check
                new Function(content);
                
                // Check for ES6 modules
                if (content.includes('import') || content.includes('export')) {
                    logSuccess(`${file}: ES6 modules syntax valid`);
                    updateResults(true);
                } else {
                    logWarning(`${file}: No ES6 modules found`);
                    updateResults(false, true);
                }
                
            } catch (error) {
                logError(`${file}: Syntax error - ${error.message}`);
                updateResults(false);
            }
        }
    }
}

function testHTMLStructure() {
    log('\n🌐 Testing HTML Structure...', 'cyan');
    
    if (fs.existsSync('index.html')) {
        try {
            const content = fs.readFileSync('index.html', 'utf8');
            
            // Check for required elements
            const requiredElements = [
                'game-menu',
                'game-board',
                'cards-container',
                'start-game-btn'
            ];
            
            let allElementsFound = true;
            for (const element of requiredElements) {
                if (content.includes(`id="${element}"`)) {
                    logSuccess(`HTML element found: #${element}`);
                } else {
                    logError(`HTML element missing: #${element}`);
                    allElementsFound = false;
                }
            }
            
            // Check for proper HTML structure
            if (content.includes('<!DOCTYPE html>') && 
                content.includes('<html') && 
                content.includes('</html>')) {
                logSuccess('HTML document structure valid');
                updateResults(allElementsFound);
            } else {
                logError('HTML document structure invalid');
                updateResults(false);
            }
            
        } catch (error) {
            logError(`Failed to read HTML file: ${error.message}`);
            updateResults(false);
        }
    }
}

function testCSSStructure() {
    log('\n🎨 Testing CSS Structure...', 'cyan');
    
    if (fs.existsSync('css/main.css')) {
        try {
            const content = fs.readFileSync('css/main.css', 'utf8');
            
            // Check for CSS imports
            if (content.includes('@import')) {
                logSuccess('CSS imports found');
                updateResults(true);
            } else {
                logWarning('No CSS imports found');
                updateResults(false, true);
            }
            
            // Check for CSS variables
            if (content.includes('--primary-blue') || content.includes('var(--')) {
                logSuccess('CSS custom properties found');
                updateResults(true);
            } else {
                logWarning('No CSS custom properties found');
                updateResults(false, true);
            }
            
        } catch (error) {
            logError(`Failed to read CSS file: ${error.message}`);
            updateResults(false);
        }
    }
}

function testPackageFiles() {
    log('\n📦 Testing Package Files...', 'cyan');
    
    // Check package.json
    if (fs.existsSync('package.json')) {
        try {
            const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
            
            if (packageJson.name && packageJson.version) {
                logSuccess('package.json is valid');
                updateResults(true);
            } else {
                logError('package.json missing required fields');
                updateResults(false);
            }
        } catch (error) {
            logError(`package.json is invalid JSON: ${error.message}`);
            updateResults(false);
        }
    } else {
        logWarning('package.json not found');
        updateResults(false, true);
    }
    
    // Check README
    if (fs.existsSync('README.md')) {
        logSuccess('README.md exists');
        updateResults(true);
    } else {
        logWarning('README.md not found');
        updateResults(false, true);
    }
    
    // Check deployment script
    if (fs.existsSync('deploy-aws.sh')) {
        logSuccess('deploy-aws.sh exists');
        updateResults(true);
    } else {
        logWarning('deploy-aws.sh not found');
        updateResults(false, true);
    }
}

function generateReport() {
    log('\n📊 Validation Report', 'magenta');
    log('==================', 'magenta');
    
    log(`\nTotal Tests: ${results.total}`);
    log(`✅ Passed: ${results.passed}`, 'green');
    log(`❌ Failed: ${results.failed}`, 'red');
    log(`⚠️  Warnings: ${results.warnings}`, 'yellow');
    
    const successRate = ((results.passed / results.total) * 100).toFixed(1);
    log(`\nSuccess Rate: ${successRate}%`);
    
    if (results.failed === 0 && results.warnings === 0) {
        log('\n🎉 All tests passed! Your game is ready to deploy.', 'green');
    } else if (results.failed === 0) {
        log('\n⚠️  All critical tests passed, but there are some warnings.', 'yellow');
    } else {
        log('\n❌ Some tests failed. Please fix the issues before deploying.', 'red');
    }
    
    // Recommendations
    if (results.failed > 0) {
        log('\n🔧 Recommendations:', 'cyan');
        log('• Fix all failed tests before deployment');
        log('• Check file paths and permissions');
        log('• Verify JavaScript syntax');
    }
    
    if (results.warnings > 0) {
        log('\n💡 Suggestions:', 'cyan');
        log('• Consider adding missing documentation files');
        log('• Review file sizes for optimization');
        log('• Add more comprehensive error handling');
    }
}

// Main validation function
function main() {
    log('🧪 Memory Cards Game Validation', 'bright');
    log('===============================', 'bright');
    
    try {
        testFileStructure();
        testFileSizes();
        testJavaScriptSyntax();
        testHTMLStructure();
        testCSSStructure();
        testPackageFiles();
        generateReport();
        
        // Exit with appropriate code
        process.exit(results.failed > 0 ? 1 : 0);
        
    } catch (error) {
        logError(`Validation failed with error: ${error.message}`);
        process.exit(1);
    }
}

// Run validation if this script is executed directly
if (require.main === module) {
    main();
}

module.exports = {
    testFileStructure,
    testFileSizes,
    testJavaScriptSyntax,
    testHTMLStructure,
    testCSSStructure,
    testPackageFiles,
    generateReport,
    results
};
