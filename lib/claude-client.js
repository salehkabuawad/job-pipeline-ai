const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;

async function callClaude(prompt) {
  const res = await fetch(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "x-api-key": ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        messages: [
          {
            role: "user",
            content: prompt
          }
        ]
      })
    }
  );

  if (!res.ok) {
    const errorText = await res.text();

    throw new Error(
      `Claude API Error ${res.status}: ${errorText}`
    );
  }

  const data = await res.json();

  return data.content?.[0]?.text || "";
}

module.exports = {
  callClaude
};
