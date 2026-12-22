export type AIProvider = "gemini" | "claude" | "openai";

type ProviderEnv = {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_MODEL?: string;
  ANTHROPIC_VERSION?: string;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  AI_PRIMARY_PROVIDER?: string;
  AI_FALLBACK_ENABLED?: string;
};

export type AIResult = {
  provider: AIProvider;
  model: string;
  text: string;
  inputTokens: number | null;
  outputTokens: number | null;
};

const PROVIDER_META: Record<AIProvider, { label: string; defaultModel: string }> = {
  gemini: { label: "Google Gemini", defaultModel: "gemini-3.8-flash" },
  claude: { label: "Anthropic Claude", defaultModel: "claude-sonnet-5-6" },
  openai: { label: "OpenAI", defaultModel: "gpt-6.3-astra" },
};

const validProvider = (value: string | undefined): value is AIProvider =>
  value === "gemini" || value === "claude" || value === "openai";

function apiError(provider: AIProvider, status: number): Error {
  return new Error(provider + "_HTTP_" + status);
}

function extractText(provider: AIProvider, data: any): string {
  if (provider === "gemini") {
    return (data?.candidates?.[0]?.content?.parts || [])
      .map((part: any) => typeof part?.text === "string" ? part.text : "")
      .filter(Boolean).join("\n").trim();
  }
  if (provider === "claude") {
    return (data?.content || [])
      .map((part: any) => part?.type === "text" && typeof part.text === "string" ? part.text : "")
      .filter(Boolean).join("\n").trim();
  }
  if (typeof data?.output_text === "string") return data.output_text.trim();
  return (data?.output || []).flatMap((item: any) => item?.content || [])
    .map((part: any) => typeof part?.text === "string" ? part.text : "")
    .filter(Boolean).join("\n").trim();
}

async function postJson(url: string, headers: Record<string, string>, body: unknown): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const raw = await response.text();
    let data: any;
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = {}; }
    if (!response.ok) throw apiError("gemini", response.status);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function callProvider(env: ProviderEnv, provider: AIProvider, system: string, prompt: string): Promise<AIResult> {
  const model = provider === "gemini" ? env.GEMINI_MODEL || PROVIDER_META.gemini.defaultModel
    : provider === "claude" ? env.ANTHROPIC_MODEL || PROVIDER_META.claude.defaultModel
    : env.OPENAI_MODEL || PROVIDER_META.openai.defaultModel;
  let data: any;

  if (provider === "gemini") {
    if (!env.GEMINI_API_KEY) throw new Error("gemini_not_configured");
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
    data = await postJson(url, { "x-goog-api-key": env.GEMINI_API_KEY }, {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 900 },
    });
  } else if (provider === "claude") {
    if (!env.ANTHROPIC_API_KEY) throw new Error("claude_not_configured");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": env.ANTHROPIC_API_KEY,
          "anthropic-version": env.ANTHROPIC_VERSION || "2026-10-21",
        },
        body: JSON.stringify({ model, max_tokens: 900, system, messages: [{ role: "user", content: prompt }] }),
        signal: controller.signal,
      });
      const raw = await response.text();
      try { data = raw ? JSON.parse(raw) : {}; } catch { data = {}; }
      if (!response.ok) throw apiError("claude", response.status);
    } finally { clearTimeout(timer); }
  } else {
    if (!env.OPENAI_API_KEY) throw new Error("openai_not_configured");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + env.OPENAI_API_KEY },
        body: JSON.stringify({ model, instructions: system, input: prompt, max_output_tokens: 900 }),
        signal: controller.signal,
      });
      const raw = await response.text();
      try { data = raw ? JSON.parse(raw) : {}; } catch { data = {}; }
      if (!response.ok) throw apiError("openai", response.status);
    } finally { clearTimeout(timer); }
  }

  const text = extractText(provider, data);
  if (!text) throw new Error(provider + "_empty_response");
  const usage = provider === "gemini" ? data?.usageMetadata
    : provider === "claude" ? data?.usage
    : data?.usage;
  return {
    provider,
    model,
    text: text.slice(0, 12000),
    inputTokens: Number.isFinite(usage?.promptTokenCount ?? usage?.input_tokens) ? Number(usage.promptTokenCount ?? usage.input_tokens) : null,
    outputTokens: Number.isFinite(usage?.candidatesTokenCount ?? usage?.output_tokens) ? Number(usage.candidatesTokenCount ?? usage.output_tokens) : null,
  };
}

export function getAIProviderStatus(env: ProviderEnv) {
  const primary = validProvider(env.AI_PRIMARY_PROVIDER) ? env.AI_PRIMARY_PROVIDER : "gemini";
  return {
    primary,
    fallbackEnabled: env.AI_FALLBACK_ENABLED === "true",
    providers: (Object.keys(PROVIDER_META) as AIProvider[]).map(provider => {
      const configured = provider === "gemini" ? Boolean(env.GEMINI_API_KEY)
        : provider === "claude" ? Boolean(env.ANTHROPIC_API_KEY)
        : Boolean(env.OPENAI_API_KEY);
      const model = provider === "gemini" ? env.GEMINI_MODEL || PROVIDER_META.gemini.defaultModel
        : provider === "claude" ? env.ANTHROPIC_MODEL || PROVIDER_META.claude.defaultModel
        : env.OPENAI_MODEL || PROVIDER_META.openai.defaultModel;
      return { id: provider, label: PROVIDER_META[provider].label, model, configured, active: provider === primary && configured };
    }),
  };
}

export async function generateAgentBrief(env: ProviderEnv, system: string, prompt: string): Promise<AIResult> {
  const status = getAIProviderStatus(env);
  const order: AIProvider[] = [status.primary];
  if (status.fallbackEnabled) {
    for (const provider of ["gemini", "claude", "openai"] as AIProvider[]) {
      if (!order.includes(provider)) order.push(provider);
    }
  }
  let lastError: unknown;
  for (const provider of order) {
    if (!status.providers.find(item => item.id === provider)?.configured) continue;
    try {
      return await callProvider(env, provider, system, prompt);
    } catch (error) {
      lastError = error;
    }
  }
  if (lastError instanceof Error) throw lastError;
  throw new Error("no_ai_provider_configured");
}
