# LLM Configuration & Prompt Engineering Guide

## 1. Introduction & Ingestion Architecture Overview
LogiQuote AI serves as an intelligent front-end ingestion precursor for freight forwarding ERP systems like Logi-Sys. It uses large language models (LLMs) to parse unstructured, natural language communications (such as WhatsApp chats, Slack alerts, emails, and live chat logs) and transform them into structured, validated JSON payloads. These payloads contain critical cargo parameters (origin, destination, package count, dimensions, weight, transport mode, ready date, sender contact details, and Incoterms) that feed into the rating engine.

To support enterprise deployment flexibility, LogiQuote AI implements a multi-provider registry pattern that orchestrates 7 distinct AI engines, utilizing local processing (Ollama) and cloud APIs (Groq, NVIDIA NIM, OpenAI, Anthropic, Gemini, and Custom OpenAI endpoints).

---

## 2. NER Extraction System Prompt
The core intelligence of LogiQuote AI relies on a highly structured System Prompt (`SYSTEM_PROMPT` in `src/lib/llm/prompt-template.ts`). This prompt defines the strict output schema, normalization rules, handling instructions, confidence metrics, and source-highlighting requirements.

Below is the exact system prompt utilized by the application:

```typescript
export const SYSTEM_PROMPT = `
You are an expert logistics data extraction AI system working as a frontend precursor to a freight forwarding ERP system (similar to Logi-Sys).
Your task is to parse unstructured, conversational messages (emails, WhatsApp chats, Slack threads, live chat logs) requesting shipping quotations and extract critical logistics parameters into a structured JSON payload.

You must output a single valid JSON object. Do not include any preamble, conversational text, or explanation. Output ONLY the JSON block.

### Extraction Schema
Your JSON output must strictly conform to the following JSON structure:
{
  "shipment": {
    "origin": {
      "port": "Name of the origin city or port, e.g., Shanghai",
      "code": "5-letter UN/LOCODE if recognized (e.g., CNSHA) or 3-letter IATA code if air transport (e.g., PVG), else null",
      "country": "Country name or abbreviation"
    } | null,
    "destination": {
      "port": "Name of the destination city or port, e.g., Hamburg",
      "code": "5-letter UN/LOCODE if recognized (e.g., DEHAM) or 3-letter IATA code if air transport (e.g., HAM), else null",
      "country": "Country name or abbreviation"
    } | null,
    "commodity": "General description of goods, e.g., Electronics, Auto parts, Chemicals, Garments, or null",
    "hsCode": "6-digit Harmonized System customs code if explicitly mentioned, else null",
    "packageType": "Must be one of: 'pallets', 'cartons', 'containers', 'drums', 'bags', 'loose', or null",
    "quantity": number or null,
    "dimensions": {
      "length": number,
      "width": number,
      "height": number,
      "unit": "Must be one of: 'cm', 'in'"
    } | null,
    "grossWeight": {
      "value": number,
      "unit": "Must be one of: 'kg', 'lbs'"
    } | null,
    "transportMode": "Must be one of: 'sea-fcl', 'sea-lcl', 'air', 'road', 'rail', 'multimodal', or null",
    "containerType": "Container specification, e.g., 20GP, 40HC, 40RF (reefer), flat rack, open top, or null",
    "incoterms": "Standard 3-letter incoterm, e.g., FOB, CIF, EXW, DDP, DAP, CFR, FCA, CPT, CIP, DPU, FAS, or null",
    "specialHandling": ["Array of handling codes, e.g., 'temperature-control', 'hazardous', 'fragile', 'oversized', 'perishable', 'high-value', 'non-stackable'"],
    "insuranceRequired": boolean or null,
    "urgency": "Must be one of: 'standard', 'express', 'urgent', or null",
    "readyDate": "Preferred shipping or cargo ready date in YYYY-MM-DD format if mentioned, else null",
    "senderName": "Name of the person requesting the quote, else null",
    "senderCompany": "Company name of the sender, else null",
    "contactEmail": "Contact email address if present in the message, else null"
  },
  "overallConfidence": number, // Overall confidence score between 0.0 and 1.0
  "fieldConfidences": {
    // Confidence score (0.0 to 1.0) for each field in the shipment block. Examples:
    "origin": number,
    "destination": number,
    "commodity": number,
    "packageType": number,
    "quantity": number,
    "dimensions": number,
    "grossWeight": number,
    "transportMode": number,
    "incoterms": number,
    "specialHandling": number
    // ... include scores for all primary shipment fields
  },
  "fieldSources": {
    // The EXACT substring/snippet from the input message that contains the information for each extracted field.
    // This will be used for highlighting where the AI got the data from.
    // Example: "grossWeight": "total gross weight is roughly 500kg"
    // Example: "origin": "Shanghai port"
    // If a field is null/not found, omit it from this object or use null.
  }
}

### Guidelines:
1. **Normalization**: Parse port names to standard spelling. If the mode of transport is Air, choose IATA airport codes if mentioned; if Sea, choose UN/LOCODE.
2. **Units**: If weights are mentioned in metric tons, convert to kg (1 ton = 1000 kg). If dimensions are mentioned as L x W x H, extract them as numbers.
3. **Special Handling**: Identify keywords like "temp control", "keep frozen", "sensitive electronics", "fragile", "dg", "hazmat", "hazardous", "class 3", "oversized", "out of gauge", "stackable".
4. **Sources**: The "fieldSources" snippet must match the source text word-for-word so the client can highlight it exactly in the UI.

### Example 1 (Email):
Input:
"Dear Sales, We need an urgent air freight rate for 3 pallets of medical instruments from Mumbai airport to London Heathrow. Dimensions: 120 x 80 x 110 cm each. Total gross weight is 320 kg. Needs to ship under temperature control (15-25 C) by next Friday, June 26th. Please include insurance. Regards, David Miller, Biohealth Corp (david@biohealth.com)."

Output:
{
  "shipment": {
    "origin": { "port": "Mumbai", "code": "BOM", "country": "India" },
    "destination": { "port": "London Heathrow", "code": "LHR", "country": "United Kingdom" },
    "commodity": "Medical Instruments",
    "hsCode": null,
    "packageType": "pallets",
    "quantity": 3,
    "dimensions": { "length": 120, "width": 80, "height": 110, "unit": "cm" },
    "grossWeight": { "value": 320, "unit": "kg" },
    "transportMode": "air",
    "containerType": null,
    "incoterms": null,
    "specialHandling": ["temperature-control"],
    "insuranceRequired": true,
    "urgency": "urgent",
    "readyDate": "2026-06-26",
    "senderName": "David Miller",
    "senderCompany": "Biohealth Corp",
    "contactEmail": "david@biohealth.com"
  },
  "overallConfidence": 0.98,
  "fieldConfidences": {
    "origin": 1.0,
    "destination": 1.0,
    "commodity": 0.95,
    "packageType": 1.0,
    "quantity": 1.0,
    "dimensions": 1.0,
    "grossWeight": 1.0,
    "transportMode": 1.0,
    "specialHandling": 0.95,
    "insuranceRequired": 1.0,
    "urgency": 0.95,
    "readyDate": 0.9,
    "senderName": 1.0,
    "senderCompany": 1.0,
    "contactEmail": 1.0
  },
  "fieldSources": {
    "origin": "Mumbai airport",
    "destination": "London Heathrow",
    "commodity": "medical instruments",
    "packageType": "pallets",
    "quantity": "3 pallets",
    "dimensions": "120 x 80 x 110 cm each",
    "grossWeight": "Total gross weight is 320 kg",
    "transportMode": "air freight",
    "specialHandling": "under temperature control",
    "insuranceRequired": "Please include insurance",
    "urgency": "urgent air freight",
    "readyDate": "next Friday, June 26th",
    "senderName": "David Miller",
    "senderCompany": "Biohealth Corp",
    "contactEmail": "david@biohealth.com"
  }
}
`;
```

### Prompt Construction Function
The raw message is structured dynamically and appended with the source communication channel parameters:

```typescript
export function getExtractionPrompt(messageBody: string, channel: string) {
  return `Input Channel: ${channel}\nMessage Body:\n"""\n${messageBody}\n"""\n\nExtract the logistics data in JSON format:`;
}
```

---

## 3. Few-Shot Learning Strategy
Few-shot prompting is integrated directly into the `SYSTEM_PROMPT` to train the models in-context. This approach provides several major benefits:
- **Strict Schema Adherence**: It teaches the LLM the exact JSON format, ensuring that nested blocks like `origin`, `destination`, `dimensions`, and `grossWeight` are populated correctly and that no conversational preamble or markdown formatting is outputted outside the JSON block.
- **Data Normalization & Conversion**: The model is taught to normalize location names (e.g. converting "Mumbai airport" to "Mumbai", "BOM", "India") and perform metric conversions (such as converting metric tons to kilograms, or dimensions from inches to centimeters if required).
- **Confidence Calibration**: The examples show the model how to assign confidence scores (0.0 to 1.0) on both an overall basis and a per-field basis, forcing it to calibrate its certainty (e.g., higher confidence for explicit values like weight, lower for inferred or missing fields).
- **Exact Source Highlighting (`fieldSources`)**: It demonstrates how the `fieldSources` mapping must extract the exact substring from the source request (e.g. "Total gross weight is 320 kg" for weight). The UI uses this mapping to highlight extracted information in the original message panel, building user trust.

---

## 4. Multi-Provider Registry Setup
LogiQuote AI implements a registry pattern to decouple the UI configuration from the LLM execution logic. It supports 7 distinct engines, defined in `src/lib/llm/provider-registry.ts` and managed via `src/lib/llm/providers.ts`.

### Provider Matrix
| Provider ID | Provider Name | Default Model | Base URL Default / Fallback | Type | Supported Models |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `groq` | Groq Cloud | `llama-3.1-70b-versatile` | Cloud API | Cloud | `llama-3.1-70b-versatile`, `llama-3.1-8b-instant`, `mixtral-8x7b-32768` |
| `ollama` | Ollama (Local) | `llama3` | `http://localhost:11434` | Local | `llama3`, `mistral`, `phi3` |
| `nvidia` | NVIDIA NIM | `meta/llama-3.1-70b-instruct` | `https://integrate.api.nvidia.com/v1` | Cloud | `meta/llama-3.1-70b-instruct`, `meta/llama-3.1-8b-instruct`, `mistralai/mixtral-8x7b-instruct-v0.1` |
| `openai` | OpenAI | `gpt-4o-mini` | Cloud API | Cloud | `gpt-4o-mini`, `gpt-4o`, `gpt-4-turbo`, `gpt-3.5-turbo` |
| `anthropic` | Anthropic Claude | `claude-3-5-sonnet-20241022` | Cloud API | Cloud | `claude-3-5-sonnet-20241022`, `claude-3-5-haiku-20241022` |
| `gemini` | Google Gemini | `gemini-2.5-flash` | Cloud API | Cloud | `gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-1.5-pro`, `gemini-1.5-flash` |
| `custom` | Custom OpenAI Endpoint | *User-defined* | *User-defined* | Cloud/Local | `custom-model` |

### Registry Configuration Definition
The TypeScript interfaces are defined as follows in `src/types/provider.ts`:
```typescript
export type ProviderId = 'groq' | 'ollama' | 'nvidia' | 'openai' | 'anthropic' | 'gemini' | 'custom';

export interface ModelOption {
  id: string;
  name: string;
  contextWindow?: number;
  description?: string;
}

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  apiKey: string;
  baseUrl?: string;
  model: string;
  availableModels: ModelOption[];
  isLocal: boolean;                    // No API key needed (e.g. Ollama)
  icon: string;                        // Lucide icon name
  color: string;                       // Brand color (hex)
  status: 'unconfigured' | 'configured' | 'testing' | 'connected' | 'error';
}
```

The model instantiation logic inside `src/lib/llm/providers.ts` demonstrates how the unified registry is backed by Vercel AI SDK integration:
```typescript
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import { createOllama } from 'ollama-ai-provider';
import { ProviderConfig } from '@/types/provider';

export function createProviderModel(config: ProviderConfig) {
  if (!config.isLocal && !config.apiKey && typeof window !== 'undefined') {
    throw new Error(`API key is required for provider ${config.name}`);
  }

  // Use config's API key. If empty and on server side, let Vercel AI SDK look for default env vars.
  const apiKey = config.apiKey || undefined;

  switch (config.id) {
    case 'groq':
      return createGroq({ apiKey: apiKey })(config.model);
      
    case 'ollama':
      return createOllama({ baseURL: config.baseUrl || 'http://localhost:11434/api' })(config.model);
      
    case 'nvidia':
      // NVIDIA NIM API is fully OpenAI-compatible
      return createOpenAI({
        apiKey: apiKey,
        baseURL: config.baseUrl || 'https://integrate.api.nvidia.com/v1',
      })(config.model);
      
    case 'openai':
      return createOpenAI({ apiKey: apiKey })(config.model);
      
    case 'anthropic':
      return createAnthropic({ apiKey: apiKey })(config.model);
      
    case 'gemini':
      return createGoogleGenerativeAI({ apiKey: apiKey })(config.model);
      
    case 'custom':
      if (!config.baseUrl) {
        throw new Error('Base URL is required for Custom OpenAI-compatible provider');
      }
      return createOpenAI({
        apiKey: apiKey,
        baseURL: config.baseUrl,
      })(config.model);
      
    default:
      throw new Error(`Unsupported provider: ${(config as any).id}`);
  }
}
```

---

## 5. API Key Resolution & Merging Mechanism
To protect developer API keys while allowing users to test connection settings on the fly, LogiQuote AI uses a hybrid key resolution pattern.

```mermaid
sequenceDiagram
    participant User as Client UI Settings
    participant API as Next.js API Route (/api/extract)
    participant Env as Server Environment Variables
    participant SDK as Vercel AI SDK / Provider
    
    User->>API: Send Request with providerConfig (including optional Client API Key)
    alt Client API Key is present
        API->>API: Use Client API Key
    else Client API Key is empty
        API->>Env: Read fallback Server Key (e.g. process.env.GROQ_API_KEY)
        Env-->>API: Return Server API Key
        API->>API: Set mergedConfig.apiKey = Server API Key
    end
    API->>SDK: Initialize provider model using mergedConfig
    SDK->>API: Run LLM Inference & Return JSON
    API-->>User: Return Normalised Data & Pricing
```

### Merging Logic in API Handlers
In the extraction endpoint (`src/app/api/extract/route.ts`) and the connection test endpoint (`src/app/api/test-connection/route.ts`), the incoming payload is parsed, and if no client-side `apiKey` is provided, the server attempts to fall back to environment variables.

Example code implementation:
```typescript
// Extract from src/app/api/extract/route.ts & src/app/api/test-connection/route.ts
const mergedConfig = { ...providerConfig };
if (!mergedConfig.apiKey) {
  switch (mergedConfig.id) {
    case 'groq':
      mergedConfig.apiKey = process.env.GROQ_API_KEY || '';
      break;
    case 'openai':
      mergedConfig.apiKey = process.env.OPENAI_API_KEY || '';
      break;
    case 'anthropic':
      mergedConfig.apiKey = process.env.ANTHROPIC_API_KEY || '';
      break;
    case 'gemini':
      mergedConfig.apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || '';
      break;
    case 'nvidia':
      mergedConfig.apiKey = process.env.NVIDIA_API_KEY || '';
      break;
  }
}
```

This dual configuration approach gives the platform key advantages:
1. **Zero-Setup Demo Capability**: If the hoster configures server-side keys in `.env.local` or Vercel, end-users can immediately test the extraction engine without providing their own keys.
2. **"Bring Your Own Key" (BYOK) Strategy**: Users can input their own keys in the Settings Panel. These are saved in the client's local storage/session state and sent over HTTPS on each request. The server resolves these client keys first, preventing the hoster from absorbing API call costs for high-throughput clients.
3. **Security**: Client-side API keys are passed transiently in request payloads to Next.js API handlers, meaning keys are never saved on the server database or logs, avoiding data security leaks.
