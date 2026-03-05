const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

export async function generateExcuse({ scenario, round, apiKey }) {
    const systemPrompt = `You are an excuse generator. You generate creative, contextual excuses.
Round: ${round + 1}/6.
Round 1-2: give a genuinely solid, believable, well-crafted excuse. Something someone could actually use.
Round 3-4: give a mediocre, slightly desperate excuse. It should sound like you're reaching.
Round 5+: give a terrible, barely-trying, almost nonsensical excuse. Phone it in.
Return ONLY the excuse. One paragraph max. No preamble, no quotes, no extra commentary.`;

    const response = await fetch(ANTHROPIC_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
            model: "claude-3-5-haiku-latest",
            max_tokens: 256,
            system: systemPrompt,
            messages: [
                {
                    role: "user",
                    content: scenario,
                },
            ],
        }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error?.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();
    return data.content[0].text;
}
