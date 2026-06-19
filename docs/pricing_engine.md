# LogiQuote AI: Pricing & Surcharge Engine Specification

LogiQuote AI operates an automated, multi-tiered pricing engine designed to ingest unstructured shipment data (extracted via LLM pipelines from email, WhatsApp, or Slack requests) and generate commercial-grade freight quotes. The engine evaluates cargo dimensions, weight, routing, transport modes, special handling requirements, Incoterms, and currency preferences to calculate precise cost breakdowns.

---

## 1. Dimensional Volume & Chargeable Weight Calculations

Freight shipping charges are determined by the greater of the actual gross weight or the volumetric (dimensional) weight of the cargo. The pricing engine normalizes all inputs to the Metric system: **Cubic Meters (CBM)** for volume and **Kilograms (kg)** for weight.

### 1.1 Volume (CBM) Calculation Formula

When dimensions are provided, the volume is calculated using the physical dimensions, unit of measure, and cargo quantity.

#### Metric Units (Centimeters)
$$\text{Volume (CBM)} = \left( \frac{\text{Length (cm)} \times \text{Width (cm)} \times \text{Height (cm)}}{1,000,000} \right) \times \text{Quantity}$$

#### Imperial Units (Inches)
$$\text{Volume (CBM)} = \left( \text{Length (in)} \times \text{Width (in)} \times \text{Height (in)} \times 0.0000163871 \right) \times \text{Quantity}$$

*Note: Volume results are mathematically rounded to three decimal places.*

### 1.2 Missing Dimensions: Volume & Weight Fallback Estimates

In instances where unstructured client requests omit physical dimensions or weights, the engine applies industry-standard defaults based on the package type:

| Package Type | Estimated Volume (CBM) per Unit | Estimated Gross Weight (kg) per Unit |
| :--- | :--- | :--- |
| **Pallet** | $1.20$ CBM | $250$ kg |
| **Carton** | $0.08$ CBM | $15$ kg |
| **Drum** | $0.25$ CBM | $200$ kg |
| **Container (20ft equivalent)** | $33.00$ CBM | $10,000$ kg |
| **Bag** | $0.05$ CBM | $25$ kg |
| **Loose / General Cargo** | $0.50$ CBM | $20$ kg |
| **Default Fallback** | $0.10$ CBM | $20$ kg |

### 1.3 Volumetric Weight Ratios & Chargeable Weight

Volumetric weight represents the space a shipment occupies relative to its actual weight. The engine compares the **Gross Weight** (converted to kg if provided in lbs, using $1 \text{ lb} = 0.453592 \text{ kg}$) and the **Volumetric Weight** using the following transport-mode ratios:

*   **Air Freight (1:6000 ratio)**: $1 \text{ CBM} = 167 \text{ kg}$
*   **Ocean Freight LCL (1:1000 ratio)**: $1 \text{ CBM} = 1,000 \text{ kg}$
*   **Road / Rail / Multimodal (1:3000 ratio)**: $1 \text{ CBM} = 333 \text{ kg}$

#### Calculation Rules for Chargeable Weight ($W_c$):
$$\text{Air Freight: } W_c = \max(W_{\text{gross\_kg}}, V_{\text{CBM}} \times 167)$$
$$\text{Ocean LCL: } W_c = \max(W_{\text{gross\_kg}}, V_{\text{CBM}} \times 1000)$$
$$\text{Road/Rail: } W_c = \max(W_{\text{gross\_kg}}, V_{\text{CBM}} \times 333)$$

### 1.4 Mode-Specific Billing Minimums
*   **Air Freight**: A minimum billing weight of **$45\text{ kg}$** is enforced. The billing weight is always rounded up to the next integer.
    $$\text{Billing Weight (Air)} = \max(45, \lceil W_c \rceil)$$
*   **Ocean LCL**: A minimum billing volume of **$1.00\text{ CBM}$** is enforced.
    $$\text{Billing Volume (Ocean LCL)} = \max(1.00, \text{Round}(V_{\text{CBM}}, 2))$$

---

## 2. Route-Based Base Freight Rates

LogiQuote AI utilizes a structured route-based rating grid lookup based on port-of-loading (POL) and port-of-discharge (POD) codes (UN/LOCODE format). When route matches are not found, default global baseline rates are applied.

### 2.1 Route Matrix (Base Rates in USD)

| Origin Port (POL) | Destination Port (POD) | Ocean FCL Rate <br>*(per Container)* | Ocean LCL Rate <br>*(per CBM)* | Air Freight Rate <br>*(per kg)* | Inland Freight Rate <br>*(per CBM / flat)* |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CNSHA** (Shanghai) | **DEHAM** (Hamburg) | $\$1,500.00$ | $\$45.00$ | $\$3.80$ | $\$110.00$ |
| **KRPUS** (Busan) | **USLAX** (Los Angeles) | $\$1,800.00$ | $\$55.00$ | $\$4.20$ | $\$90.00$ |
| **NLRTM** (Rotterdam) | **INMAA** (Chennai) | $\$1,200.00$ | $\$40.00$ | $\$3.50$ | $\$80.00$ |
| **Global Default** *(Fallback)* | *Any Other Port Pair* | $\$1,400.00$ | $\$50.00$ | $\$4.00$ | $\$100.00$ |

### 2.2 Main Carriage Freight Formulas

Depending on the shipment's transport mode, the primary freight charge is calculated as follows:

*   **Ocean FCL**:
    $$\text{Freight Cost (USD)} = \text{Ocean FCL Rate} \times \text{Container Quantity}$$
    *(Container Quantity is the input quantity if package type is set to containers, otherwise it defaults to 1)*
*   **Ocean LCL**:
    $$\text{Freight Cost (USD)} = \text{Ocean LCL Rate} \times \text{Billing Volume}$$
*   **Air Freight**:
    $$\text{Freight Cost (USD)} = \text{Air Freight Rate} \times \text{Billing Weight (Air)}$$
*   **Inland / Road / Rail**:
    $$\text{Freight Cost (USD)} = \text{Inland Freight Rate} \times \text{Billing Volume}$$

---

## 3. Surcharge Structure & Calculations

Surcharges are calculated automatically to account for fuel volatility, terminal handling logistics, and customs documentation.

### 3.1 Fuel Surcharge (FSC) / Bunker Adjustment Factor (BAF)

Fuel surcharges adjust dynamically based on the mode of transport to offset fuel price fluctuations.

*   **Air Freight (FSC)**: Assessed on a per-kilogram basis with a minimum fee of $\$50.00$.
    $$\text{FSC}_{\text{Air}} = \max(50.00, 0.75 \times \lceil W_c \rceil)$$
*   **Ocean FCL (BAF)**: Charged as a flat rate per container.
    $$\text{BAF}_{\text{FCL}} = 180.00 \times \text{Container Quantity}$$
*   **Ocean LCL & Inland/Road (FSC)**: Calculated as a fixed percentage ($15\%$) of the main carriage freight charge.
    $$\text{FSC}_{\text{LCL/Road}} = \text{Freight Cost (USD)} \times 0.15$$

### 3.2 Terminal Handling Charges (THC)

THC represents fees charged by port/airport terminals for loading and unloading cargo. These are split between the origin port (`THC-O`) and destination port (`THC-D`).

| Transport Mode | Origin THC (`THC-O`) Formula | Destination THC (`THC-D`) Formula |
| :--- | :--- | :--- |
| **Ocean FCL** | $\$220.00 \times \text{Container Qty}$ | $\$250.00 \times \text{Container Qty}$ |
| **Ocean LCL** | $\max(50.00, 25.00 \times \text{Billing Volume})$ | $\max(70.00, 35.00 \times \text{Billing Volume})$ |
| **Air Freight** | $\max(40.00, 0.12 \times \lceil W_c \rceil)$ | $\max(50.00, 0.15 \times \lceil W_c \rceil)$ |
| **Inland / Road** | $\$50.00$ *(Flat fee)* | $\$65.00$ *(Flat fee)* |

### 3.3 Customs Clearance Documentation Fees

Export and import documentation fees are charged on a flat rate per shipment transaction:

*   **Export Customs Clearance (`CUST-O`)**: $\$110.00$ USD flat rate.
*   **Import Customs Entry (`CUST-D`)**: $\$125.00$ USD flat rate.

---

## 4. Special Cargo Handling & Value-Added Surcharges

Special surcharges are applied when shipments require specialized equipment, hazardous cargo handling, or commercial risk mitigation.

### 4.1 Hazardous Cargo Fee (Hazmat - `SP-HAZ`)
Triggered when the shipment data's special handling instructions contain terms indicating hazard classifications (e.g., `haz`, `class`, `imo`, `flammable`). It is a flat fee structured by transport mode:
*   **Ocean FCL**: $\$350.00$ USD
*   **Air Freight**: $\$250.00$ USD
*   **Other Modes (LCL, Road)**: $\$150.00$ USD

### 4.2 Temperature-Controlled Reefer Fee (`SP-TEMP`)
Triggered when cargo requires refrigeration or temperature logging (e.g., `temp`, `cool`, `reefer`, `perish`). It is a flat fee structured by transport mode:
*   **Ocean FCL**: $\$450.00$ USD
*   **Air Freight**: $\$300.00$ USD
*   **Other Modes (LCL, Road)**: $\$200.00$ USD

### 4.3 Cargo Insurance Surcharge (`INS`)
Applied when standard cargo protection is explicitly requested.
*   **Rate**: $\$85.00$ USD flat fee.

---

## 5. Incoterms 2020 Payer Cost-Splits

LogiQuote AI maps cost responsibilities dynamically based on Incoterms 2020 rules. The engine assigns each generated charge line item to either the **Buyer** or the **Seller** according to the trade terms resolved.

### 5.1 Charge Responsibility Allocation Matrix

The table below details how each charge code is assigned depending on the Incoterms value:

| Incoterm | `CUST-O`<br>*(Export Customs)* | `THC-O`<br>*(Origin THC)* | `FRT` & `FSC`<br>*(Freight & Fuel)* | `THC-D`<br>*(Dest THC)* | `CUST-D`<br>*(Import Customs)* | `SP-HAZ`/`SP-TEMP` / `INS`<br>*(Surcharges/Insurance)* |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **EXW** | Buyer | Buyer | Buyer | Buyer | Buyer | Buyer |
| **FOB / FCA / FAS** | **Seller** | **Seller** | Buyer | Buyer | Buyer | Buyer |
| **CFR / CPT** | **Seller** | **Seller** | **Seller** | Buyer | Buyer | Buyer |
| **CIF / CIP** | **Seller** | **Seller** | **Seller** | Buyer | Buyer | **Seller** *(Insurance only)*<br>Buyer *(Haz/Temp)* |
| **DAP / DPU** | **Seller** | **Seller** | **Seller** | **Seller** | Buyer | **Seller** |
| **DDP** | **Seller** | **Seller** | **Seller** | **Seller** | **Seller** | **Seller** |

> [!IMPORTANT]
> Under CIF and CIP terms, the Seller is contractually responsible for the insurance premium. The engine automatically re-assigns the `INS` charge line code to the **Seller**, while keeping hazardous/temperature-controlled surcharges (`SP-HAZ`/`SP-TEMP`) assigned to the **Buyer**.

---

## 6. Multi-Currency Conversions and Precision Control

All internal rating tables and calculations are executed in USD as the base currency. For user display and localized quotation outputs, the engine performs real-time currency conversions.

### 6.1 Exchange Rate Grid

The engine uses fixed exchange rates for instant conversions across the UI:

$$\text{Base Exchange Rate: } 1.00 \text{ USD} = 0.92 \text{ EUR} = 83.00 \text{ INR}$$

| Target Currency | Conversion Factor | Symbol |
| :--- | :--- | :---: |
| **USD** | $1.00$ | `$` |
| **EUR** | $0.92$ | `€` |
| **INR** | $83.00$ | `₹` |

### 6.2 Precision & Rounding Rules

To prevent floating-point arithmetic drift and ensure financial precision, rounding is applied at the item level:

1.  **Rate Conversion**:
    $$\text{Converted Rate} = \text{Round}(\text{USD Rate} \times \text{Exchange Rate}, \text{decimals})$$
    *Note: `decimals` is set to 1 if the charge basis is percentage-based (%), and 2 for all flat/unit rates.*
2.  **Amount Conversion**:
    $$\text{Converted Amount} = \text{Round}(\text{USD Amount} \times \text{Exchange Rate}, 2)$$
3.  **Grand Total Summation**:
    $$\text{Total Quote Value} = \sum (\text{Converted Amount})$$
    *Note: Summation is performed using the converted amounts to prevent rounding discrepancies in UI display tables.*

---

## 7. Calculation Flow and Lifecycle

The following flowchart outlines the logic pipeline executed for every freight calculation:

```mermaid
graph TD
    A[Unstructured Freight Request] --> B[LLM Data Extraction]
    B --> C{Verify Physical Dimensions}
    C -- No Dimensions --> D[Apply Package Fallback Volume & Weight]
    C -- Dimensions Present --> E[Calculate CBM & Convert Weights to kg]
    D --> F[Determine Chargeable Weight Based on Transport Mode Ratio]
    E --> F
    F --> G[Lookup Port Codes & Route Base Freight Rates]
    G --> H[Calculate Base Freight + Dynamic Fuel Surcharges]
    H --> I[Apply Terminal Handling Charges THC-O & THC-D]
    I --> J[Evaluate Customs Fees & Special Surcharges HAZ/TEMP/INS]
    J --> K[Map Costs to Buyer/Seller using Incoterms 2020 rules]
    K --> L[Convert to Requested Currency USD/EUR/INR]
    L --> M[Output Structured Quote Object]
```
