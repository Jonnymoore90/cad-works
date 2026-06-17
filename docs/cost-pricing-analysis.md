## CAD Works 3D Printing Cost & Pricing Baseline (Nov 2025)

### Base Assumptions
- Two in-house FDM printers (0.4 mm nozzle, 200×200×200 mm build volume)
- PLA filament price: **$20 per 1 kg spool** ⇒ **$0.020/gram** (covers common brands stocked nationwide)
- Average nozzle & machine power draw: **120 W** during printing
- Electricity rate: **$0.15/kWh** (US commercial average)
- Packaging: corrugated box + wrap = **$1.50** per shipment
- Filler/labels/tape = **$0.75** per shipment
- Labor: operator time **$20/hour**; typical job setup + QA + packing = **18 minutes** (0.3 hr)
- Shipping: USPS Ground Advantage (1 lb zone 4 baseline) ≈ **$5.75** with cubic soft-pack rate
- Scrap/waste allowance: **10 %** of filament usage for purges/supports

### Cost Per Gram & Energy
- Effective filament cost with 10 % waste: $0.020 × 1.10 = **$0.022/gram**
- Energy cost per print hour: 0.12 kW × $0.15 = **$0.018/hour**

### Reference Print Scenarios
| Job size | Net filament | Runtime | Filament cost | Energy | Labor | Pack/Ship | Total cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Small desk accessory | 80 g | 2.5 h | $1.76 | $0.05 | $6.00 | $6.50 | **$15.31** |
| Medium household tool | 200 g | 5 h | $4.40 | $0.09 | $6.00 | $6.50 | **$16.99** |
| Large custom part | 400 g | 9 h | $8.80 | $0.16 | $8.00 | $6.50 | **$23.46** |

> Labor assumes setup/QA/packing, not full runtime. Operators can run multiple jobs; labor is loaded as touch-time.

### Pricing Strategy (Free Shipping Included)
1. **Tiered Flat Pricing**
   - Small (≤100 g, ships in poly mailer): **$34** ⇒ gross margin ≈ 55 %
   - Medium (101–300 g): **$49** ⇒ gross margin ≈ 65 %
   - Large (301–600 g): **$69** ⇒ gross margin ≈ 66 %
   - Oversize (601–1000 g, may require multi-part shipping): quote on demand with 2× material markup + $12 logistics buffer.

2. **Add-ons**
   - Rush printing/ship (cuts queue, overnight label): +$25
   - Premium finish (sanding/paint): +$18 base + $0.05/gram consumables.

3. **Profitability Checks**
   - Even after material spikes to $28/kg, effective cost = $0.0308/g; medium job total cost rises to ~$22 ⇒ margin remains >55 % at $49 price.
   - Power costs can 3× without major impact (<$0.30/job).
   - Free shipping sustainable up to 1 lb; ensure checkout blocks orders requiring multi-box fulfillment or adds surcharge.

### Operational Notes
- Keep two spools of core colors on hand; reorder when inventory <3 spools to avoid rush pricing.
- Bundle multiple small orders per shipping pickup to leverage USPS manifest savings (~$0.40/package).
- Track actual material/time per printer in Notion to refine tier thresholds monthly.
- Consider resin prints for small premium jobs → higher material cost ($45/L) but supports higher pricing; evaluate once volumes grow.





