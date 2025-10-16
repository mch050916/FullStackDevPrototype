/**
 * Translation Controller
 * Handles Google Translate API integration for recipe translation
 */

const { Translate } = require('@google-cloud/translate').v2;

// Initialize Google Translate client
const translate = new Translate({
    key: process.env.GOOGLE_TRANSLATE_API_KEY
});

// Supported languages for the translation service
const SUPPORTED_LANGUAGES = {
    'es': 'Spanish',
    'zh': 'Chinese (Simplified)',
    'ja': 'Japanese'
};

/**
 * Translate recipe text to target language
 */
const translateRecipe = async (req, res) => {
    try {
        const { text, targetLanguage } = req.body;
        
        // Validate input
        if (!text || !targetLanguage) {
            return res.status(400).json({
                success: false,
                error: 'Text and target language are required'
            });
        }
        
        // Validate target language
        if (!SUPPORTED_LANGUAGES[targetLanguage]) {
            return res.status(400).json({
                success: false,
                error: `Unsupported language: ${targetLanguage}. Supported languages: ${Object.keys(SUPPORTED_LANGUAGES).join(', ')}`
            });
        }
        
        // Translate the text
        const [translation] = await translate.translate(text, targetLanguage);
        
        res.json({
            success: true,
            originalText: text,
            translatedText: translation,
            targetLanguage: targetLanguage,
            languageName: SUPPORTED_LANGUAGES[targetLanguage]
        });
        
    } catch (error) {
        console.error('Translation error:', error);
        
        // Handle specific Google Translate API errors
        if (error.code === 7) {
            return res.status(401).json({
                success: false,
                error: 'Google Translate API authentication failed. Please check your API credentials.'
            });
        } else if (error.code === 3) {
            return res.status(400).json({
                success: false,
                error: 'Invalid request parameters for translation.'
            });
        } else if (error.code === 8) {
            return res.status(429).json({
                success: false,
                error: 'Translation API quota exceeded. Please try again later.'
            });
        }
        
        res.status(500).json({
            success: false,
            error: 'Translation service temporarily unavailable. Please try again later.'
        });
    }
};

/**
 * Get supported languages
 */
const getSupportedLanguages = (req, res) => {
    res.json({
        success: true,
        languages: SUPPORTED_LANGUAGES
    });
};

/**
 * Translate recipe ingredients
 */
const translateIngredients = async (req, res) => {
    try {
        const { ingredients, targetLanguage } = req.body;
        
        // Validate input
        if (!ingredients || !Array.isArray(ingredients) || !targetLanguage) {
            return res.status(400).json({
                success: false,
                error: 'Ingredients array and target language are required'
            });
        }
        
        // Validate target language
        if (!SUPPORTED_LANGUAGES[targetLanguage]) {
            return res.status(400).json({
                success: false,
                error: `Unsupported language: ${targetLanguage}`
            });
        }
        
        // Translate each ingredient (preserving quantities)
        const translatedIngredients = await Promise.all(
            ingredients.map(async (ingredient) => {
                try {
                    // Extract quantity and unit from ingredient string
                    // Format: "2 cups flour" -> quantity: "2 cups", ingredient: "flour"
                    const match = ingredient.match(/^(\d+(?:\/\d+)?(?:\s+\w+)?)\s+(.+)$/);
                    
                    if (match) {
                        const [, quantity, ingredientName] = match;
                        const [translation] = await translate.translate(ingredientName, targetLanguage);
                        return `${quantity} ${translation}`;
                    } else {
                        // If no quantity found, translate the whole string
                        const [translation] = await translate.translate(ingredient, targetLanguage);
                        return translation;
                    }
                } catch (error) {
                    console.error(`Error translating ingredient "${ingredient}":`, error);
                    return ingredient; // Return original if translation fails
                }
            })
        );
        
        res.json({
            success: true,
            originalIngredients: ingredients,
            translatedIngredients: translatedIngredients,
            targetLanguage: targetLanguage,
            languageName: SUPPORTED_LANGUAGES[targetLanguage]
        });
        
    } catch (error) {
        console.error('Ingredients translation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to translate ingredients. Please try again later.'
        });
    }
};

module.exports = {
    translateRecipe,
    getSupportedLanguages,
    translateIngredients
};
