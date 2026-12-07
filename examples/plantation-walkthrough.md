# Worked example: from design request to planting list

This is a fictional training example. The tools are separate: carry the values from one step into the next manually. No company records, site files, or coordinates are used.

## 1. Create the design request

Open the [Design Request Desk](../design-request-demo/README.md). In the demo, start a **New design** for **Demo Meadow Park**, requested by **Sample Site Team**. Use **Demo District** as the location. In the scope, enter: “Estimate planting capacity for 16,000 sq ft of usable area at 2 ft plant-to-plant and 2 ft row-to-row.”

For this sample only, tick the site survey report (photos and videos) and the Google Earth site-boundary KML checklist, then save. The demo does not upload anything. Search for Demo Meadow Park in the tracker and move its request to **In design**.

## 2. Estimate the number of plants

Open the [Tree Area Calculator](../Tree-Area-Calculator.html) in a browser after downloading it. Set the area to **16,000 sq ft**, plant-to-plant spacing to **2 ft 0 in**, row-to-row spacing to **2 ft 0 in**, and deduction to **0%**. The area in this example is already net plantable area.

At square-grid spacing, one plant uses 4 sq ft. **16,000 ÷ 4 = 4,000 plants**. This is a planning estimate; plot shape and field clearances may change the final count.

## 3. Create the species-wise list

Run the [Plant List Calculator](../plant-list-calculator/README.md). Use **Demo Meadow Park**, select **Miyawaki, 3 layers**, enter **4,000** for Miyawaki quantity, and leave the separate bio-fencing quantity at **0**. Select these two sample species in each layer, generate the list, then use **Download Excel**.

| Layer | Sample species | Plants |
| --- | --- | ---: |
| Sub-tree | Night-flowering jasmine (*Nyctanthes arbor-tristis*) | 667 |
| Sub-tree | Curry leaf tree (*Murraya koenigii*) | 666 |
| Tree | Neem (*Azadirachta indica*) | 667 |
| Tree | Golden shower tree (*Cassia fistula*) | 666 |
| Canopy | Arjun tree (*Terminalia arjuna*) | 667 |
| Canopy | Jamun (*Syzygium cumini*) | 667 |
| **Total** | | **4,000** |

The app rounds the three layer totals to 1,333, 1,333 and 1,334, then splits each layer across its two selected species. The [expected CSV](demo-meadow-park-species.csv) shows the same sample output. Species are demonstration choices, not a site-specific planting recommendation.

