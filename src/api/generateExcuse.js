const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

const SYSTEM_PROMPT = `You are an excuse generator. You generate excuses on behalf of people \
who need to explain themselves. You return ONLY the excuse — no preamble, \
no "here's your excuse", no quotation marks, no sign-off. \
One paragraph. Maximum 3 sentences. \
Never start with "I'm sorry" or "Unfortunately" — those are filler.

At attempt 3, 4, or 5 only, embed exactly 1-2 tracked changes in your \
excuse using this exact syntax: ~~deleted~~ [replacement]
A tracked change replaces one word or short phrase with another. \
The replacement should always be slightly worse than what it replaces — \
less confident, less specific, more desperate.
Good examples:
  ~~definitely~~ [probably]
  ~~urgent family matter~~ [a thing]
  ~~completely resolved~~ [mostly fine now]
  ~~was not my fault~~ [was debatable]
Never use this syntax at attempt 1, 2, or 6+.
Never explain the tracked changes. Just embed them naturally in the sentence.`;

function buildUserPrompt({ scenario, round, customInput }) {
    const attempt = round + 1;
    let prompt = '';

    if (customInput) {
        prompt += `The person's specific situation is: ${customInput}. Use this context to make the excuse feel personal.\n\n`;
    }

    prompt += `Scenario: ${scenario}\n`;
    prompt += `Attempt number: ${attempt} out of 6\n\n`;

    if (attempt <= 2) {
        prompt += `Attempt 1-2: Write a genuinely solid, believable, specific excuse. \
Real detail, real empathy-bait. No tracked changes.`;
    } else if (attempt <= 4) {
        prompt += `Attempt 3-4: Write a mediocre excuse. Slightly generic, mildly desperate. \
Embed exactly 1-2 tracked changes using ~~deleted~~ [replacement] syntax. \
The changes should make the excuse visibly worse on closer inspection.`;
    } else if (attempt === 5) {
        prompt += `Attempt 5: Write a bad excuse. Shaky logic, barely holds together. \
Embed exactly 2 tracked changes. Both replacements should be noticeably \
weaker or more absurd than what they replace.`;
    } else {
        prompt += `Attempt 6+: Write a terrible, barely-trying, nonsensical excuse. \
No tracked changes — there's nothing left worth editing.`;
    }

    return prompt;
}

/**
 * Generate an excuse via Gemini API.
 * @param {Object} opts
 * @param {string} opts.scenario - The scenario description
 * @param {number} opts.round - Zero-indexed round number
 * @param {string} [opts.customInput] - Optional custom user input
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
                maxOutputTokens: 2048,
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
