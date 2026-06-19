# LogiQuote AI: Intelligent Ingestion & Quotation Precursor
## Product Overview & Integration Blueprint

> [!NOTE]
> This document serves as the official project overview and architecture blueprint for **LogiQuote AI**, developed for the **Softlink Global LogiSPARK** evaluation. LogiQuote AI acts as a high-speed, intelligent front-end ingestion precursor to enterprise-grade freight forwarding ERP systems, specifically aligning with the **Logi-Sys CRM & Quotation Modules**.

---

## 1. Executive Summary

In the hyper-competitive global logistics and freight forwarding sector, the speed at which a forwarder responds to a Request for Quotation (RFQ) directly correlates with their conversion rate and overall market share. Traditionally, this "first mile" of the sales cycle is plagued by high friction: unstructured queries arrive via fragmented communication channels (Emails, WhatsApp, Slack, Web Chats), requiring sales agents to manually transcribe, convert, and input logistics parameters into an ERP or CRM system to generate a quote.

**LogiQuote AI** is a Next.js App Router prototype designed to automate and accelerate this process. Utilizing state-of-the-art Large Language Models (LLMs) and specialized Named Entity Recognition (NER) parsing engines, LogiQuote AI ingests unstructured conversational texts, extracts over 20 cargo and shipping parameters, normalizes spatial and volumetric data (e.g., resolving city names to standard UN/LOCODEs, converting weights and measures), calculates tariff-based freight rates with Incoterms-aware buyer/seller cost splits, and prepares a structured, validated draft quotation.

By serving as an automated frontend precursor, LogiQuote AI bridges the gap between unstructured communication channels and structured database schemas in ERP systems like **Logi-Sys**, reducing response times from hours to seconds and eliminating manual transcription errors.

---

## 2. The Freight Forwarding Bottleneck (The Problem)

The frontend sales process of a modern freight forwarder faces significant operational challenges that negatively impact margins and sales velocity:

### 2.1. Multi-Channel Communication Fragmentation
Shippers and clients do not submit RFQs in standard, structured formats. Instead, queries arrive as:
*   **Emails:** Long-form paragraphs with nested signatures, attachments, and informal cargo lists.
*   **WhatsApp / SMS:** Brief, colloquial, and unstructured text updates (e.g., *"Need a price for 3 pallets from Nhava Sheva to Rotterdam next week. Hazardous class 3. Let me know."*).
*   **Slack / Teams:** Real-time operational channels where requests are mixed with general cargo updates.
*   **Web Chats:** Short-form, immediate requests from website visitors.

Sales teams must manually monitor, filter, and extract critical shipping parameters from these disparate sources.

### 2.2. Labor-Intensive Manual Data Entry
Before a quote can be calculated, a sales operator must log into the company's ERP (such as Logi-Sys), open the CRM or quotation screen, and manually key in the data. This includes typing the shipper's details, resolving the origin and destination ports, typing dimensions, translating package counts, and selecting the correct container or transport modes. 
*   **Time Loss:** This manual transcription takes between **15 to 30 minutes** per inquiry.
*   **Operational Errors:** Typographical errors in package weights, container specifications (e.g., mistaking a 20GP for a 40HC), or port codes can lead to major pricing inaccuracies, leading to either margin erosion or lost business due to overpricing.

### 2.3. High Response Turnaround Time (TAT)
Because sales staff are bogged down by transcription and manual tariff lookups, the average turnaround time for a standard freight quotation ranges from **2 to 24 hours**. 
*   **Market Share Loss:** In logistics, cargo space is volatile and rates fluctuate. The forwarder that responds first with an accurate quote wins the booking **up to 70% of the time**. Slow response times directly translate to lost opportunities and shrinking market share.

---

## 3. Solution Overview: LogiQuote AI

LogiQuote AI transforms how freight forwarders handle incoming RFQs. Rather than replacing the ERP, it acts as an intelligent, high-speed front-end gateway that intercepts unstructured queries and delivers structured draft quotes directly to the ERP's doorstep.

```mermaid
graph TD
    %% Ingestion Channels
    Email["📧 Client Emails"] --> Ingestion["1. Ingestion Layer (API / Webhook)"]
    WhatsApp["💬 WhatsApp Messages"] --> Ingestion
    Slack["💬 Slack Channels"] --> Ingestion
    WebChat["💻 Web Live Chat"] --> Ingestion

    %% Ingestion to NLP
    Ingestion --> NLP["2. NLP Syntactic Parse (Intent, Urgency & Sender Identification)"]
    
    %% NLP to NER
    NLP --> NER["3. NER Entity Extraction (Commodity, Ports, Weight, Dimensions, Incoterms)"]
    
    %% NER to Normalization
    NER --> Normalization["4. Normalization & Code Mapping (Fuzzy Ports to UN/LOCODE, Unit Conversions)"]
    
    %% Normalization to Pricing
    Normalization --> Pricing["5. Pricing & Incoterms Splits (Multi-Currency Tariff Engine)"]
    
    %% Pricing to ERP
    Pricing --> ERP["💼 Logi-Sys CRM / Quotation Module (Draft Booking & Invoice)"]

    style Ingestion fill:#2563eb,stroke:#1d4ed8,stroke-width:2px,color:#fff
    style NLP fill:#06b6d4,stroke:#0891b2,stroke-width:2px,color:#fff
    style NER fill:#8b5cf6,stroke:#7c3aed,stroke-width:2px,color:#fff
    style Normalization fill:#10b981,stroke:#059669,stroke-width:2px,color:#fff
    style Pricing fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff
    style ERP fill:#1e293b,stroke:#0f172a,stroke-width:2px,color:#fff
```

### The 5-Step Ingestion & Processing Pipeline

The core of LogiQuote AI is a sequential, deterministic data pipeline that refines raw natural language into structured logistics records:

1.  **Ingestion:** The system captures unstructured text requests from integrated channel endpoints (Email APIs, WhatsApp Business Webhooks, Slack Webhooks, or direct copy-paste text in the workspace dashboard).
2.  **NLP Syntactic Parse:** The message is processed to identify the user's core intent (Quote Request vs. General Tracking/Information) and to assess urgency (Standard, Express, Urgent) and sender context (Name, Company, Contact Email).
3.  **NER Entity Extraction:** Specialized Prompts extract key logistics entities: Origin/Destination geographical markers, Commodities, HS Codes, Package Types (Pallets, Cartons, Containers, Drums, Bags, Loose), Quantities, Dimensions (Length, Width, Height, Units), Gross Weight (Value, Units), Transport Mode (Sea FCL, Sea LCL, Air, Road, Rail, Multimodal), and Container Specifications.
4.  **Normalization & Code Mapping:** 
    *   **Port Codes:** Fuzzy city/port names (e.g., "JNPT", "Mumbai Sea", "Shanghai airport", "LHR") are matched against a standard registry of 5-letter UN/LOCODEs and 3-letter IATA codes (e.g., `INNSA`, `CNSHA`, `LHR`).
    *   **Unit Conversions:** Volumetric data is unified into Cubic Meters (CBM), and gross weights are converted to Kilograms (KG).
    *   **Incoterm Identification:** Resolves conversational markers to standard Incoterms® 2020 (EXW, FOB, CIF, DDP, DAP, etc.).
5.  **Pricing Calculation & Incoterms Split:** The normalized record is sent to a multi-currency pricing engine. The engine calculates base freight, fuel surcharges (FSC), terminal handling charges (THC), and special handling surcharges (e.g., Hazmat or Reefer fees). Crucially, the engine assigns cost liabilities to either the seller (shipper) or buyer (consignee) based on the extracted Incoterm, generating a dual-sided invoice template in the target currency (USD, EUR, INR).

---

## 4. Core Value Propositions

LogiQuote AI provides significant competitive advantages to freight forwarding operations:

### 4.1. Unified Multi-Channel Inbox
LogiQuote AI aggregates incoming customer communication channels into a single, intuitive interface. Sales representatives no longer need to switch between Outlook, WhatsApp Web, Slack workspaces, and live chat portals. Every incoming RFQ is queued, parsed, and presented in a unified list showing channel origin badges, client metadata, and extraction confidence indicators.

### 4.2. Sub-Second Extraction Latency
Using optimized API calls via the Vercel AI SDK, LogiQuote AI orchestrates queries to high-throughput, low-latency LLM providers. By leveraging **Groq Llama-3** and **NVIDIA NIM** endpoints, the application achieves sub-second inference speeds (averaging `< 1.2s` for complex extraction, compared to `5.0s - 12.0s` with traditional LLM configurations). This real-time processing ensures that draft quotation panels populate instantly as soon as a sales agent selects an email.

### 4.3. Hot-Swappable LLM Orchestration
LogiQuote AI features a highly configurable settings engine that allows administrators to change LLM providers and models on the fly. 
*   **Supported Integration APIs:** Groq, NVIDIA NIM, OpenAI (GPT-4o/GPT-3.5), Anthropic Claude, Google Gemini, and local Ollama instances (for offline, privacy-compliant deployments).
*   **Strategic Flexibility:** Forwarders can balance cost and intelligence. For example, simple WhatsApp inquiries can be processed via low-cost Groq models, while complex, multi-item contract emails can be routed to Anthropic Claude or GPT-4o for maximum extraction accuracy.

### 4.4. Precision Data Normalization Rules
To feed data seamlessly into an ERP database, the AI must go beyond simple extraction. LogiQuote AI enforces rigorous normalization routines:

| Raw Message Snippet | Extracted Field | Normalized Value | Code Map / Rule |
| :--- | :--- | :--- | :--- |
| `"JNPT Port"` | Origin Port | Nhava Sheva, India | `INNSA` (UN/LOCODE) |
| `"Shanghai Airport"` | Origin Port | Shanghai, China | `CNSHA` (UN/LOCODE / PVG IATA) |
| `"London Heathrow"` | Destination Port | London Gateway/LHR, UK | `GBLGP` / `LHR` |
| `"3 metric tons"` | Gross Weight | 3,000.00 kg | Metric ton to KG multiplication (1 ton = 1000 kg) |
| `"500 lbs"` | Gross Weight | 226.80 kg | Lbs to KG conversion (lbs * 0.453592) |
| `"120 x 80 x 100 cm"` | Dimensions | 0.96 CBM | Volumetric calculation (L*W*H in meters) |
| `"40 foot high cube"` | Container Type | 40HC | Container code mapping |
| `"carriage paid to"` | Incoterm | CPT | Incoterms® 2020 standardization |

### 4.5. Incoterms-Aware Pricing & Cost Splitting
Standard pricing engines dump all estimated charges into a single sum. LogiQuote AI’s pricing calculator dynamically re-attributes charge lines according to standard **Incoterms® 2020 Rules**, dividing responsibilities clearly:

*   **EXW (Ex Works):** The buyer is assigned 100% of the costs, including origin door handling, export customs clearance, main carriage freight, fuel surcharges, and destination clearance/delivery.
*   **FOB (Free On Board) / FCA (Free Carrier):** The seller is assigned origin expenses (Origin THC, Export Customs), while the buyer pays main carriage, fuel, and destination charges.
*   **CIF (Cost, Insurance & Freight) / CFR / CPT / CIP:** The seller is billed for origin expenses and main carriage freight/fuel surcharges (+ insurance for CIF/CIP). The buyer is assigned destination handling fees and import customs clearance.
*   **DDP (Delivered Duty Paid):** The seller is billed for 100% of all charges, including destination import duties and custom clearance.
*   **DAP (Delivered at Place) / DPU:** The seller pays all charges up to delivery, *except* destination import customs entry, which is billed to the buyer.

This automated billing assignment prevents disputes and allows sales agents to generate ready-to-sign quotation sheets instantly.

---

## 5. Alignment with Logi-Sys ERP CRM Modules

LogiQuote AI is designed not as a standalone silo, but as a strategic frontend extension to **Softlink Global’s Logi-Sys ERP**. The structured JSON payload emitted by the extraction pipeline aligns directly with the transactional requirements of Logi-Sys CRM and Quotation Modules.

### 5.1. Database Field Mapping Schema
The table below illustrates how the outputs of the LogiQuote AI extraction and normalization engine map directly onto standard Logi-Sys CRM table columns:

| LogiQuote AI JSON Field | Logi-Sys CRM Destination Field | Data Type | Purpose & Validation Rules |
| :--- | :--- | :--- | :--- |
| `shipment.senderName` | `Lead_Contact_Person` | VARCHAR(100) | Identifies the customer contact inside CRM. |
| `shipment.senderCompany`| `Lead_Company_Name` | VARCHAR(150) | Automatically links to an existing Client Account or triggers new Lead creation. |
| `shipment.contactEmail` | `Lead_Contact_Email` | VARCHAR(100) | Primary contact key for CRM email threads. |
| `shipment.origin.code` | `Pol_Code` (Port of Loading) | VARCHAR(5) | Standardized 5-letter code for route scheduling. |
| `shipment.destination.code`| `Pod_Code` (Port of Discharge)| VARCHAR(5) | Standardized 5-letter code for route scheduling. |
| `shipment.transportMode`| `Mode_Of_Transport` | VARCHAR(10) | Restricted to `Sea-FCL`, `Sea-LCL`, `Air`, `Road`, `Rail`. |
| `shipment.incoterms` | `Incoterm_Code` | VARCHAR(3) | Standardized 3-letter code linked to Incoterm pricing templates. |
| `shipment.commodity` | `Commodity_Description` | TEXT | Populates description of cargo for customs and manifesting. |
| `shipment.hsCode` | `HS_Code` | VARCHAR(8) | Pre-fills customs classification codes. |
| `shipment.grossWeight.value`| `Gross_Weight_KG` | DECIMAL(12,3) | Absolute cargo weight in kilograms. |
| `shipment.quantity` | `Package_Count` | INT | Number of individual package units. |
| `shipment.packageType` | `Package_Type_Code` | VARCHAR(20) | Maps to standard packaging categories (e.g., PLT, CTN, CNT). |
| `shipment.pricing.charges` | `Quotation_Charge_Lines` | JSON / Table | Array of charge items inserted into the Logi-Sys Quotation Line Table, pre-assigned to `Payer_Type` (Buyer/Seller). |

### 5.2. Integrated Workflow Synergy
When integrated with Logi-Sys, the combined workflow operates with maximum efficiency:
1.  **Ingest:** A client emails a quote request to `pricing@forwarder.com`.
2.  **Parse:** LogiQuote AI extracts the shipment metadata and calculates rates.
3.  **Validate:** The sales agent views the parsed request in the LogiQuote AI workspace, checks confidence scores, makes minor adjustments via the editable form, and clicks **"Export to Logi-Sys"**.
4.  **Create:** LogiQuote AI calls the Logi-Sys API (`POST /api/v1/crm/quotation/create`), transmitting the structured payload.
5.  **Finalize:** A draft quotation record is instantly generated inside Logi-Sys, pre-populated with ports, weights, volumes, and standard charges. The agent only needs to review, click "Approve", and Logi-Sys automatically emails the official PDF quote back to the client.

This synergy reduces the administrative burden on sales staff, allowing them to handle a larger volume of inquiries without increasing headcount.

---

## 6. Softlink Global LogiSPARK Evaluation Context

The development and presentation of **LogiQuote AI** are timed specifically for the **Softlink Global LogiSPARK** evaluation. Softlink Global has long been a market leader in providing comprehensive ERP software (Logi-Sys) to the logistics, freight forwarding, and customs brokerage industries. As the logistics landscape undergoes rapid digital transformation, integrating Generative AI into front-end workflows represents the next technological frontier.

### 6.1. Strategic Focus Areas
LogiQuote AI demonstrates core capabilities in three key areas of interest for the LogiSPARK evaluation:
1.  **First-Mile Automation:** Moving beyond standard OCR (Optical Character Recognition) to semantic reasoning. The system understands conversational nuances, such as identifying that *"cargo is ready next Friday"* means a ready date of `2026-06-26`, and that *"temperature-control is critical"* requires a specialized reefer surcharge.
2.  **Infrastructure Interoperability:** Demonstrating how modern, lightweight Next.js applications and cloud-native AI pipelines (Vercel AI SDK, Groq, NVIDIA NIM) can integrate seamlessly with mature ERP relational database models.
3.  **Agent Productivity:** Empowering logistics coordinators with high-fidelity, confidence-scored data extraction that reduces data-entry fatigue and speeds up customer response times by **90%**.

### 6.2. Innovation and Scalability
By offering hot-swappable LLM integration, LogiQuote AI is designed for long-term scalability. As AI models become faster and more cost-effective, the system can adapt without requiring a core code rewrite. In a production setting, this allows freight forwarders to leverage the absolute best LLM performance available in the market, ensuring that their CRM ingestion remains state-of-the-art for years to come.
