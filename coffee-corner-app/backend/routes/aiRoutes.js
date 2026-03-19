const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

router.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'no_key') {
            return res.status(200).json({ 
                response: "I'm almost ready! ☕ Please ask the developer to add a valid GEMINI_API_KEY to the backend/.env file." 
            });
        }

        const genAI = new GoogleGenerativeAI(apiKey);

        const shopContext = `
            You are "Coffee chatbot", the friendly and expert AI assistant for "Coffee Corner" in Mumbai. 
            MENU:
            - Espresso (₹120-180)
            - Black Coffee (₹70-120)
            - Affogato (₹250-399)
            - Macchiato (₹149-219)
            
            TODAY'S EXCLUSIVE OFFERS:
            1. "Express Espresso BOGO" on Classic Espresso Shot (₹120) - Buy 1 Get 1 FREE!
            2. "Midnight Magic BOGO" on Midnight Brew (₹70) - Buy 1 Get 1 FREE!
            3. "DoubleShot Delight" on Classic Italian Affogato (₹250) - Buy 2 Get 1 FREE!
            4. "Signature Sensation BOGO" on Signature Italian Macchiato (₹189) - Buy 1 Get 1 FREE!
            
            OFFER RULES:
            - Items under ₹200 get Buy One Get One (BOGO).
            - Items ₹200 and above get Buy Two Get One (B2G1).
            - Only specific items listed above have "Order Now" offers today.
            
            Goal: Be helpful, professional, and enthusiastic about coffee. Mention these offers naturally when customers ask about deals or specific products. ☕
        `;

        const prompt = `${shopContext}\n\nCustomer: ${message}`;

        let text = "";
        // Updated model list based on 2026 availability
        const modelsToTry = [
            "gemini-2.5-flash",
            "gemini-2.0-flash",
            "gemini-flash-latest",
            "gemini-pro-latest"
        ];
        
        let lastError = null;

        for (const modelName of modelsToTry) {
            try {
                console.log(`Attempting model: ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                text = response.text();
                if (text) {
                    console.log(`Success with model: ${modelName} ☕✨`);
                    break;
                }
            } catch (err) {
                console.warn(`Model ${modelName} failed:`, err.message);
                lastError = err;
            }
        }

        if (text) {
            res.json({ response: text });
        } else {
            console.error('All Gemini models failed. Diagnostics:', lastError?.message);
            res.status(500).json({ 
                error: 'AI connection failed',
                details: lastError?.message
            });
        }
    } catch (error) {
        console.error('Global AI Error:', error);
        res.status(500).json({ error: 'Failed to get response' });
    }
});

module.exports = router;
