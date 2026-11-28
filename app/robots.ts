export default function robots() {
    return {
          rules: [
            {
                      userAgent: "*",
                      allow: "/",
            },
            {
                      userAgent: [
                                  "GPTBot",
                                  "ChatGPT-User",
                                  "OAI-SearchBot",
                                  "PerplexityBot",
                                  "Perplexity-User",
                                  "ClaudeBot",
                                  "Claude-User",
                                  "Claude-SearchBot",
                                  "Google-Extended",
                                  "Applebot-Extended",
                                  "Amazonbot",
                                ],
                      allow: "/",
            },
                ],
          sitemap: "https://www.ritumbhara.com/sitemap.xml",
    };
}
