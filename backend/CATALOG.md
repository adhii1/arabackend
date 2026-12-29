# Managing the ARA catalog

Edit products.json and restart or redeploy the API. Each entry has a unique name, a positive whole-rupee price or `null` for pending prices, an image filename from the frontend images directory and one category.

| Category | Store section |
| --- | --- |
| coins | Sculptures / Coins |
| idols | Sculptures / Idols |
| big | Fragrance / Big Box and Incense Sticks |
| small | Fragrance / Small Box and Incense Sticks |
| cones | Fragrance / Explore All (Dhoop) |

Upload new images before publishing the corresponding entry. Keep names stable because they identify products in saved carts and orders. The storefront reads GET /api/products on load. The frontend catalog.js contains a fallback copy for first visits during an outage. Refresh that copy when releasing the frontend.

Run npm ci and node --test from backend. Start the API with npm start. Serve the frontend directory with python3 -m http.server 5173 --bind 127.0.0.1 and open http://localhost:5173.

## Before launch

Idols require a `sizes` array of unique positive integer heights in inches. A separate cart line is used for each selected height. Pending items stay in the cart and are excluded from payment. Confirm names and prices before enabling payment for the new items. Deploy the backend first. Test payment, email, spreadsheet and WhatsApp confirmation with test credentials before enabling live checkout. The automated tests use a simulated payment provider.
