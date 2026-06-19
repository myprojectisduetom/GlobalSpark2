# LogiQuote AI: System Architecture & Event Flow

LogiQuote AI is a high-performance Next.js App Router prototype engineered for the Softlink Global LogiSPARK evaluation. Positioned as an intelligent, AI-powered pre-entry pipeline for ERP systems, it ingests unstructured freight requests from conversational endpoints (Emails, WhatsApp, Slack, Web Chat), processes them via advanced Large Language Models (LLMs), resolves and standardizes logistics metadata, and structures a dynamically priced, Incoterm-compliant draft quote ready for ERP ingestion.

---

## 1. System Architecture Overview

LogiQuote AI leverages a decoupled frontend-backend architecture unified within the Next.js App Router framework. This layout facilitates seamless UI rendering, low-latency API proxying to model gateways, and context management.

```
c:\Users\HP\OneDrive\Desktop\Global_spark
├── src/
│   ├── app/                                 # Next.js App Router Pages & API Routes
│   │   ├── api/
│   │   │   ├── extract/route.ts             # Main AI extraction endpoint
│   │   │   └── test-connection/route.ts     # Health check for LLM credentials
│   │   ├── demo/page.tsx                    # Main interactive workspace
│   │   ├── history/page.tsx                 # Past quotes dashboard
│   │   ├── settings/page.tsx                # LLM gateway configurations
│   │   └── layout.tsx                       # App shell & context providers
│   ├── components/                          # Modular React Components
│   │   ├── inbox/                           # Conversational channels, inbox views
│   │   ├── pipeline/                        # Extraction visualizer steps
│   │   ├── quote/                           # Structuring forms, pricing, JSON viewers
│   │   ├── settings/                        # API key & model selectors
│   │   └── ui/                              # Shared Tailwind UI components
│   ├── context/                             # Global client-side state managers
│   │   ├── HistoryContext.tsx               # Caches quote operations & latency
│   │   └── ProviderContext.tsx              # Dynamic model configuration
│   ├── hooks/                               # React Hooks
│   │   └── useExtraction.ts                 # Visual flow trigger & API broker
│   ├── lib/                                 # Business logic & core engines
│   │   ├── data/                            # Datasets (UN/LOCODEs, samples)
│   │   ├── extraction/                      # Normalizer, parser, pricing engines
│   │   ├── llm/                             # Prompt templates & LLM connectors
│   │   └── utils/                           # Core helpers (storage obfuscation)
│   └── types/                               # TypeScript declarations
```

---

## 2. Global State Management

Application state is managed using a combination of local component hooks and global React Context Providers wrapped around the root layouts:

### `ProviderContext`
Stores the active LLM configurations. It maintains:
*   A registry of available providers: `groq`, `ollama`, `nvidia`, `openai`, `anthropic`, `gemini`, and `custom` (supporting local base URLs).
*   API keys, target model names, and connection statuses.
*   Synchronization of key configs back to the browser storage.

### `HistoryContext`
Maintains a log of all successfully extracted quotations. It records the payload structures, source messages, selected models, and execution latencies, enabling audit trails and recall.

### `useExtraction` Hook
The operational brain of the client. It handles the loading states, triggers visual stepper milestones in parallel with backend API calls, and handles fallbacks if key configurations are missing.

---

## 3. Secure Storage Layer (LocalStorage Obfuscation)

To preserve model configurations and API credentials across browser reloads without exposing plain text in local storage, LogiQuote AI employs a client-side obfuscation layer within `src/lib/utils/storage.ts`.

### Logic Flow

```
[UI Config Inputs] ──> [ProviderContext] ──> [storage.encryptKey (Base64 btoa)] ──> [localStorage]
                                                                                            │
[UI Component Render] <── [ProviderContext] <── [storage.decryptKey (Base64 atob)] <────────┘
```

1.  **Encryption (`encryptKey`)**: Takes plain text keys and encodes them via the browser's native `btoa` function into a Base64-obfuscated string. This protects key data against basic string-matching inspection of browser profiles.
2.  **Decryption (`decryptKey`)**: Restores original values on context instantiation using `atob`. If decoding fails (e.g., due to corrupt formatting), the handler reverts to the raw key value.
3.  **Context Synchronization**: The `ProviderContext` maps configurations on-write to obfuscate keys before they hit disk storage, and maps configurations on-mount to decrypt them.

---

## 4. The 5-Step Visual Pipeline

The extraction sequence transitions raw incoming customer queries into fully priced cargo structures. The transition is tracked visually in the frontend using `PipelineVisualizer` states (1 through 5) mapped to backend operations:

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FE as Next.js Client (React components)
    participant BE as Next.js Route Handler (/api/extract)
    participant LLM as LLM API (Groq/Nvidia/OpenAI/Gemini/Ollama)

    User->>FE: Click "Extract Quote"
    Note over FE: Step 1: Ingestion
    FE->>BE: POST /api/extract (message, channel, providerConfig)
    Note over FE: Parallel: animatePipeline() starts (Step 2 -> 3 -> 4 -> 5)
    
    Note over BE: Step 2: NLP Parse
    BE->>BE: Merge API Keys + Select Provider Model
    BE->>LLM: Send structured system prompt & user email
    LLM-->>BE: Return raw JSON/text with variables & source text snippets

    Note over BE: Step 3: NER Entity Isolation
    BE->>BE: parseLLMResponse() isolates JSON & validates against Zod Schema

    Note over BE: Step 4: Normalization & UN/LOCODE Lookup
    BE->>BE: findPortDetails() maps names to UN/LOCODEs (e.g. Nhava Sheva -> INNSA)
    BE->>BE: calculatePricing() estimates charges (Freight, FSC, THC, etc.)
    BE->>BE: Apply Incoterm 2020 payer split rules & currency conversions

    BE-->>FE: Return fully structured & normalized ExtractionResult
    Note over FE: Step 5: Draft Quote Ready
    Note over FE: Render Interactive Quote, Grand Totals, and Confidence Indicators
```

### Detailed Pipeline Steps

#### Step 1: Ingestion
*   **Action**: Unstructured customer messages arrive via simulated channels (Email, WhatsApp, Slack, or Chat).
*   **Mechanism**: The user selects a message in the `InboxPanel` and clicks **Extract Quote**. The `useExtraction` hook is triggered, setting the local state `pipelineStep` to `1` (Ingestion) and firing a POST request to `/api/extract`.

#### Step 2: NLP Parse (Context Parsing)
*   **Action**: Parsing the message body to understand core context, intent, and parameters.
*   **Mechanism**: The backend route handler `/api/extract` intercepts the message payload, initializes the target LLM gateway using Vercel AI SDK's `generateText`, and feeds a system prompt containing formatting guidelines alongside the customer query. The LLM acts as an semantic interpreter, separating cargo requests from conversational noise.

#### Step 3: NER Entity (Entity Isolation)
*   **Action**: Detecting and separating specific logistics variables (Origin, Destination, Incoterms, Dimensions, Weight, Commodity).
*   **Mechanism**: The LLM outputs a structured JSON block containing properties for every key shipping parameter. Accompanying this block is the `fieldSources` mapping—which records the exact substring within the customer's text that supplied the value. The parser sanitizes the response, isolates the JSON string, and validates it against the `ExtractionResultSchema` Zod model.

#### Step 4: Normalize (Normalization & UN/LOCODE Lookup)
*   **Action**: Translating conversational terms into standard ERP database values.
*   **Mechanism**: The backend runs the raw extraction through `normalizeShipmentData`:
    *   **UN/LOCODE Resolution**: Port names (e.g., "Nhava Sheva", "JNPT") are searched against `PORT_CODES` to yield official identifiers and country matches (e.g., `code: "INNSA"`, `name: "Nhava Sheva"`, `country: "India"`).
    *   **Incoterms Standardisation**: Conversational codes are capitalized and matched to standard formulas (e.g., `EXW`, `FOB`, `DDP`).
    *   **Cargo & Transport Translation**: Evaluates container requirements and cargo sizes to classify modes (e.g., LCL vs. FCL).
    *   **Pricing Engine Calculation**: Runs the normalized parameters through the pricing engine (`pricing.ts`), assigning cost codes (Freight, FSC, THC, Surcharges) using Incoterms 2020 logic to determine who pays which fee (Buyer vs. Seller), converting totals into the selected active currency (USD, EUR, INR).

#### Step 5: Quote Ready
*   **Action**: Handing off the complete, validated payload back to the client interface.
*   **Mechanism**: The frontend transitions to step `5`, receiving the data, updating the interactive fields in the `QuotePanel`, showing confidence levels, and updating the status badge. The quote is now ready for approval and transmission to the simulated ERP.

---

## 5. Interactive Side-by-Side Hover Source Highlighting

LogiQuote AI implements an intuitive, interactive hover highlighting feature. When a user hovers over a structured parameter in the right-hand quote panel, the specific text fragment in the original source message on the left panel highlights automatically.

```mermaid
graph TD
    subgraph Right Pane: ExtractedFields
        A[Mouse Over Field Row<br/>e.g. Origin Port] -->|onMouseEnter| B(Trigger onHoverField 'origin')
    end
    
    subgraph App State Manager: DemoPage
        B -->|setHoveredField| C{State: hoveredField = 'origin'}
    end

    subgraph Left Pane: MessageView
        C -->|Propagates state| D[MessageView gets hoveredField='origin']
        D -->|Retrieve Source Snippet| E[Lookup source text:<br/>message.extraction.fieldSources.origin<br/>e.g. 'Nhava Sheva']
        E -->|Create RegEx Split| F[Split message body by snippet: /Nhava Sheva/gi]
        F -->|Render Parts| G[Render parts. If part matches snippet, wrap in CSS mark tag]
        G -->|Visual Output| H[Highlight text snippet on UI in violet/cyan]
    end
```

### Implementation Details

1.  **State Initiation**:
    The main layout page (`src/app/demo/page.tsx`) maintains the shared state:
    ```typescript
    const [hoveredField, setHoveredField] = useState<string | null>(null);
    ```
2.  **Triggering Hover**:
    Each field row in the `ExtractedFields` component triggers the mouse events:
    ```typescript
    onMouseEnter={() => onHoverField(key)} // e.g., 'origin'
    onMouseLeave={() => onHoverField(null)}
    ```
3.  **Source Identification & Matching**:
    The `MessageView` component receives the active `hoveredField` prop. Inside the text body renderer (`renderBodyWithHighlights`), it accesses the source maps:
    ```typescript
    const fieldSources = message.extraction.fieldSources;
    const highlightSnippet = fieldSources[hoveredField]; // e.g., "Nhava Sheva, India"
    ```
4.  **Regular Expression Splitting**:
    The system escapes special characters in the highlight snippet, constructs a case-insensitive regular expression, and splits the body text into segments:
    ```typescript
    const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapeRegExp(highlightSnippet)})`, 'gi');
    const parts = bodyText.split(regex);
    ```
5.  **Dynamic Rendering**:
    The text fragments are mapped. Segments matching the target snippet are wrapped inside a `<mark>` element styled with a glow border and background highlight transition:
    ```tsx
    {parts.map((part, index) => {
      if (part.toLowerCase() === highlightSnippet.toLowerCase()) {
        return (
          <mark 
            key={index} 
            className="bg-accent-violet/30 text-accent-violet dark:text-accent-cyan dark:bg-accent-cyan/20 border-b-2 border-accent-violet dark:border-accent-cyan px-0.5 rounded font-medium shadow-sm transition-all"
            title={`Source for: ${hoveredField}`}
          >
            {part}
          </mark>
        );
      }
      return part;
    })}
    ```

---

## 6. Pricing, Charge Logic, and Incoterm Splits

The pricing engine (`src/lib/extraction/pricing.ts`) parses the shipment profile and computes standard freight quote tables based on commercial transport principles:

### Volumetric Weight Conversions
The system calculates structural volume in Cubic Meters (CBM) from cargo dimensions and quantities. It applies industry ratios to compare raw physical weight against volume-based weight to establish **Chargeable Weight**:
*   **Air Cargo**: $1\text{ CBM} = 167\text{ kg}$
*   **Sea LCL**: $1\text{ CBM} = 1000\text{ kg}$
*   **Road/Rail/Multimodal**: $1\text{ CBM} = 333\text{ kg}$

### Incoterms 2020 Liability Model
Every generated charge item contains a `payer` field set to `'buyer'` or `'seller'`. The payer is dynamically mapped based on the parsed shipment Incoterm:

| Incoterm | Export Customs Clearance (`CUST-O`) | Origin Port Handling (`THC-O`) | Main Carriage Freight (`FRT` & `FSC`) | Destination Port Handling (`THC-D`) | Import Customs Entry (`CUST-D`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **EXW** | Buyer | Buyer | Buyer | Buyer | Buyer |
| **FOB / FCA** | **Seller** | **Seller** | Buyer | Buyer | Buyer |
| **CFR / CIF** | **Seller** | **Seller** | **Seller** | Buyer | Buyer |
| **DAP** | **Seller** | **Seller** | **Seller** | **Seller** | Buyer |
| **DDP** | **Seller** | **Seller** | **Seller** | **Seller** | **Seller** |

### Multi-Currency conversions
Total quotes calculate in USD. They are multiplied on-demand by static conversion rates (`EUR`: `0.92`, `INR`: `83`) and rounded to decimal values when toggled in the UI.
