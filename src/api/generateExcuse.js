const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

export async function generateExcuse({ scenario, round }) {
    if (!API_KEY) {
        throw new Error("API key not configured");
    }

    const systemPrompt = `You are an excuse generator. You generate creative, contextual excuses.
Round: ${round + 1}/6.
Round 1-2: give a genuinely solid, believable, well-crafted excuse. Something someone could actually use.
Round 3-4: give a mediocre, slightly desperate excuse. It should sound like you're reaching.
Round 5+: give a terrible, barely-trying, almost nonsensical excuse. Phone it in.
Return ONLY the excuse. One paragraph max. No preamble, no quotes, no extra commentary.`;

    const response = await fetch(GEMINI_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            system_instruction: {
                parts: [{ text: systemPrompt }],
            },
            contents: [
                {
                    parts: [{ text: scenario }],
                },
            ],
            generationConfig: {
                maxOutputTokens: 1024,
                temperature: 0.9,
            },
        }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(
            error?.error?.message || `API error: ${response.status}`
        );
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}
