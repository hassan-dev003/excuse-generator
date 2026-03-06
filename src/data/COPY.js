/**
 * Every string in the app lives here. No inline copy in components.
 */

/** Clamps round index to array bounds — components never think about this */
export function getRoundCopy(arr, round) {
    return arr[Math.min(round, arr.length - 1)];
}

const COPY = {
    // ──────────────────────────────────
    // APP_IDENTITY
    // ──────────────────────────────────
    appName: "excuse generator",
    taglines: [
        "we won't judge (much)",
        "we were going to make this better but—",
        "helping you help yourself (kind of)",
        "not liable for any consequences",
        "excuses, delivered. mostly.",
    ],
    logoTooltip: "we had a better logo but it's complicated",

    // ──────────────────────────────────
    // BANNERS
    // ──────────────────────────────────
    betaBanner: "🚧 some features are temporarily unavailable",
    cookieBanner: "we use cookies or whatever",
    cookieButton: "ok fine",

    // ──────────────────────────────────
    // FORM
    // ──────────────────────────────────
    inputPlaceholder: "explain your situation… briefly please",
    inputLimitReached: "that's enough detail",
    generateButton: "generate",
    customLoadingMessage: "ok reading this… give us a second",

    // ──────────────────────────────────
    // LOADING_MESSAGES (indexed by round)
    // ──────────────────────────────────
    loadingMessages: [
        "crafting your excuse…",
        "checking if this is believable…",
        "consulting our experts…",
        "give us a moment",
        "working on it",
        "…",
    ],

    // ──────────────────────────────────
    // COMMENTARY (indexed by round)
    // ──────────────────────────────────
    commentary: [
        "here you go 👍",
        "this one's solid too, don't worry",
        "okay so this is like… the third time. here.",
        "look we're doing our best here",
        "you're on your own honestly",
        "maybe just tell the truth",
    ],

    // ──────────────────────────────────
    // DISCLAIMER (indexed by round)
    // ──────────────────────────────────
    disclaimer: [
        "results may vary",
        "results may vary",
        "we're a little concerned",
        "we don't recommend using this one",
        "please just apologize honestly",
        "💀",
    ],

    // ──────────────────────────────────
    // REGEN_BUTTON (indexed by round)
    // ──────────────────────────────────
    regenButton: [
        "that won't work",
        "still no",
        "seriously?",
        "really?",
        "...what do you want from us",
        "ugh",
    ],

    // ──────────────────────────────────
    // COPY_BUTTON
    // ──────────────────────────────────
    copyButton: {
        default: "copy excuse",
        copied: "copied. godspeed.",
        copiedLate: "copied. we were never here.",
    },

    // ──────────────────────────────────
    // FOOTER
    // ──────────────────────────────────
    footer: {
        version: "v0.9 (beta)",
        disclaimer: "not liable for any consequences",
        disclaimerHover: "seriously though",
    },

    // ──────────────────────────────────
    // ERRORS
    // ──────────────────────────────────
    errors: {
        apiFailed: "that's weird, it worked on our end",
        invalidKey: "this key doesn't work. not our fault.",
        emptyInput: "you have to at least tell us something",
        rateLimited: "okay we need a minute. ironically.",
    },
};

export default COPY;
