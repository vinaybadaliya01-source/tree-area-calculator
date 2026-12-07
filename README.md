# Tree Area Calculator

Estimate how many trees fit on a plantation plot based on planting area and spacing.

## How to use

1. Open the [live calculator](https://vinay-tree-area-planner.bakedcardinal8.chatgpt.site/) or open `Tree-Area-Calculator.html` in a browser.
2. Enter the available planting area and its unit. Exclude paths and other non-plantable areas if they are not part of the available area.
3. Enter plant-to-plant and row-to-row spacing to estimate the total tree count.

## Worked example

[Follow the end-to-end sample](examples/plantation-walkthrough.md) from a fictional design request through the 4,000-plant estimate to a species list and CSV.

With 16,000 sq ft of planting area and 2 ft × 2 ft spacing, each tree takes 4 sq ft in a square grid. The estimate is **4,000 trees** (16,000 ÷ 4). Actual field counts depend on plot shape and edge clearances.

## Next: create a species-wise planting list

Open the [Plant List Calculator source and setup instructions](plant-list-calculator/README.md). Enter the estimated total from the Tree Area Calculator, choose the plantation layers and select the species. The Plant List Calculator distributes quantities and exports a spreadsheet. For the example above, carry the 4,000-tree estimate into the second tool as the target total.

## Before both calculators: collect the design request

The [Design Request Desk demo](design-request-demo/README.md) shows how a team can check the site survey and KML, submit a design request, and track revisions. The demo uses fictional data and has no connection to any live form or company system.

## Optional: install the Tree Area Calculator

The manifest, app icons and service worker are included. To try installation and offline use, serve this repository over HTTPS and open Tree-Area-Calculator.html. Open it once online and wait for the offline-ready message before disconnecting. Opening the downloaded HTML directly still runs the calculator, but does not register the service worker.

## Separate workflow demo: vendor review

The [Vendor Review Desk demo](vendor-review-demo/README.md) shows fictional vendor registration, document checklists, clarification, resubmission and review decisions. It runs in the browser and does not connect to any live company system.

## Separate workflow demo: work orders

The [Work Order Desk demo](work-order-demo/README.md) shows a fictional work request, approval, issue, revision and completion in a searchable browser-local register.

## License

The original calculator source code and documentation are available under the [MIT License](LICENSE). Third-party dependencies retain their own licenses; no rights in third-party assets or trademarks are granted by this repository license.
