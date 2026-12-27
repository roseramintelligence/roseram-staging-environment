export interface GeminiInlineData {
  data?: string;
  mimeType?: string;
}

export interface GeminiPart {
  text?: string;
  speechMetadata?: { style: string };
  inlineData?: GeminiInlineData;
}

export interface GeminiGenerateRequest {
  apiKey?: string;
  model: string;
  contents:
    | string
    | Array<{
        role: string;
        parts: GeminiPart[];
      }>;
  config?: {
    responseMimeType?: string;
    temperature?: number;
    responseModalities?: string[];
    speechConfig?: {
      voiceConfig?: {
        prebuiltVoiceConfig?: {
          voiceName: string;
        };
      };
    };
  };
  apiVersion?: "v1beta" | "v1";
  userAgent?: string;
}

export interface GeminiGenerateResponse {
  text: string;
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
}

export async function geminiGenerateContent(
  req: GeminiGenerateRequest
): Promise<GeminiGenerateResponse> {
  const apiKey = req.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const version = req.apiVersion || "v1beta";
  const url = `https://generativelanguage.googleapis.com/${version}/models/${encodeURIComponent(
    req.model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents =
    typeof req.contents === "string"
      ? [{ role: "user", parts: [{ text: req.contents }] }]
      : req.contents;

  const body: Record<string, unknown> = { contents };
  if (req.config) {
    const generationConfig: Record<string, unknown> = {};
    if (req.config.responseMimeType) {
      generationConfig.responseMimeType = req.config.responseMimeType;
    }
    if (typeof req.config.temperature === "number") {
      generationConfig.temperature = req.config.temperature;
    }
    if (req.config.responseModalities) {
      generationConfig.responseModalities = req.config.responseModalities;
    }
    if (req.config.speechConfig) {
      generationConfig.speechConfig = req.config.speechConfig;
    }
    if (Object.keys(generationConfig).length > 0) {
      body.generationConfig = generationConfig;
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (req.userAgent) {
    headers["User-Agent"] = req.userAgent;
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    const err = new Error(
      `Gemini API error (${res.status}): ${errText.slice(0, 500)}`
    ) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: {
        parts?: GeminiPart[];
      };
    }>;
  };

  const parts = json.candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .map((p) => (typeof p.text === "string" ? p.text : ""))
    .join("");

  return {
    text,
    candidates: json.candidates,
  };
}
