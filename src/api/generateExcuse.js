const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

const SYSTEM_PROMPT = `You are an excuse generator. You generate excuses on behalf of people \
who need to explain themselves. You return ONLY the excuse — no preamble, \
no "here's your excuse", no quotation marks, no sign-off. \
One paragraph. Maximum 3 sentences. \
Never start with "I'm sorry" or "Unfortunately" — those are filler.`;

function buildUserPrompt({ scenario, round, customInput }) {
    const attempt = round + 1;
    let prompt = '';

    // Custom input gets personal context prepended
    if (customInput) {
        prompt += `The person's specific situation is: ${customInput}. Use this context to make the excuse feel personal.\n\n`;
    }

    prompt += `Scenario: ${scenario}\n`;
    prompt += `Attempt number: ${attempt} out of 6\n\n`;

    if (attempt <= 2) {
        prompt += `Attempt 1-2: Write a genuinely solid, believable, and specific excuse. \
It should sound like something a real person would actually say. \
Real detail, real empathy-bait.`;
    } else if (attempt <= 4) {
        prompt += `Attempt 3-4: Write a mediocre excuse. It's trying but not very hard. \
Slightly generic, one weird detail that doesn't quite land, \
mildly desperate energy.`;
    } else if (attempt === 5) {
        prompt += `Attempt 5: Write a bad excuse. It barely makes sense. \
The logic is shaky. A 6 year old could poke holes in it.`;
    } else {
        prompt += `Attempt 6+: Write a terrible excuse. It is nonsensical, \
gives up halfway through, possibly contradicts itself. \
The person writing it has clearly lost the will.`;
    }

    return prompt;
}

/**
 * Generate an excuse via Gemini API.
 * @param {Object} opts
 * @param {string} opts.scenario - The scenario description (quick-pick prompt or custom text)
 * @param {number} opts.round - Zero-indexed round number
 * @param {string} [opts.customInput] - Optional custom user input for personal context
 */
export async function generateExcuse({ scenario, round, customInput }) {
    if (!API_KEY) {
        throw new Error("API key not configured");
    }

    const userPrompt = buildUserPrompt({ scenario, round, customInput });

    const response = await fetch(GEMINI_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            system_instruction: {
                parts: [{ text: SYSTEM_PROMPT }],
            },
            contents: [
                {
                    parts: [{ text: userPrompt }],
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
