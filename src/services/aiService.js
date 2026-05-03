import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
let genAI = null;

if (apiKey) {
    genAI = new GoogleGenerativeAI(apiKey);
}

export const generateTeamAnalysis = async (squad, budget) => {
    if (!genAI) throw new Error("Gemini API key is not configured.");
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const squadSummary = squad.map(p => `${p.name} (${p.role}, ₹${p.price}Cr)`).join(', ');

    const prompt = `
    Act as a professional IPL T20 cricket coach and data analyst. 
    Review the following drafted IPL fantasy squad: ${squadSummary || 'No players drafted yet.'}
    Remaining Budget: ₹${budget}Cr.

    Provide a tactical breakdown of this squad in JSON format with exactly this structure:
    {
      "verdict": "A very short, punchy 2-4 word verdict (e.g., 'CHAMPION MATERIAL', 'NEEDS BALANCE', 'BOWLING HEAVY')",
      "strength": {
        "title": "A short title for the main strength (e.g., 'Explosive Powerplay')",
        "description": "A 1-2 sentence description of the strength based on the drafted players."
      },
      "flaw": {
        "title": "A short title for the main weakness (e.g., 'Death Over Economy')",
        "description": "A 1-2 sentence description of the critical flaw."
      },
      "xfactor": {
        "title": "A short title for the X-factor player or strategy",
        "description": "A 1-2 sentence description of the hidden potential."
      },
      "trade": {
        "reasoning": "A 1-2 sentence explanation of why a trade is needed.",
        "outPlayerName": "Name of player to drop (must be from the drafted squad, or 'None' if empty)",
        "inPlayerName": "Name of an ideal player profile or specific player to target",
        "impact": "Percentage of win chance impact (e.g., '+12% Win Chance')"
      }
    }

    Return ONLY valid JSON. Do not include markdown blocks like \`\`\`json.
    `;

    try {
        const result = await model.generateContent(prompt);
        let text = result.response.text().trim();
        // Remove markdown formatting if the model still returns it
        if (text.startsWith('\`\`\`json')) text = text.replace(/^\`\`\`json/, '');
        if (text.startsWith('\`\`\`')) text = text.replace(/^\`\`\`/, '');
        if (text.endsWith('\`\`\`')) text = text.replace(/\`\`\`$/, '');
        return JSON.parse(text);
    } catch (error) {
        console.error("Error generating analysis:", error);
        throw error;
    }
};

export const askAICoach = async (chatHistory, newMessage, squad) => {
    if (!genAI) throw new Error("Gemini API key is not configured.");
    
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const squadContext = squad.map(p => `${p.name} (${p.role})`).join(', ');
    
    const systemInstruction = `You are a professional IPL strategy coach. The user is building a fantasy cricket squad. 
    Their current drafted players are: ${squadContext || 'None'}.
    Keep your responses punchy, insightful, and formatted cleanly. Max 3 sentences per response. Use cricket terminology accurately.`;

    const formattedHistory = chatHistory.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
    }));

    try {
        const chat = model.startChat({
            history: [
                { role: 'user', parts: [{ text: systemInstruction }] },
                { role: 'model', parts: [{ text: "Understood. I'm ready to analyze your squad." }] },
                ...formattedHistory
            ],
            generationConfig: {
                maxOutputTokens: 250,
            },
        });

        const result = await chat.sendMessage(newMessage);
        return result.response.text();
    } catch (error) {
        console.error("Error in AI Coach chat:", error);
        throw error;
    }
};
