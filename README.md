# ReWear — Verified WMSU Student Secondhand Fashion Marketplace (Working Prototype)

Lightweight HTML5 + Bootstrap 5 + Vanilla JavaScript working prototype ready for **free static deployment on Vercel**.

## Project Structure
- `index.html` — Responsive UI shell, role switcher, navigation, and all Bootstrap modals (Terms & Agreement, Reservation, Handoff PIN/QR, Digital Breakdown Receipt, Chat, CSAT Rating, Student Council Drop-Off Slip, WMSU ID Verification).
- `css/styles.css` — Custom theme matching the ReWear Figma palette (warm cream, muted plum, sage, and soft peach).
- `js/data.js` — Pre-seeded WMSU student profiles, clothing listings with exact measurements & hygiene checklists, active reservation (`PIN: 482915`), sample receipt, active Student Council drives, and offline-safe garment illustrations.
- `js/app.js` — Interactive marketplace logic persisted in `localStorage` with a 1-click **Reset Demo** button.

## Deploy to Vercel (100% Free)
1. Push the `rewear-prototype` folder contents (`index.html`, `css/`, `js/`) to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Leave **Framework Preset** as `Other` and **Build Command** blank → click **Deploy**.

## Quick Live Pitch Demo Script (2 Minutes)
1. **Browse & Trust:** Click **Browse**, filter by size/price, open **Relaxed Linen Blouse** to highlight exact measurements, hygiene checklist, and Verified WMSU seller reliability score.
2. **Anti-No-Show Reservation + Terms:** Click **Reserve for Campus Handoff**, pick a WMSU pickup point, check the **Terms & Agreement** (4-hr cancellation / 2-strike policy), and generate the 6-digit PIN & QR Pass.
3. **10% Platform Fee + Breakdown Receipt:** Open **My Account → My Listings**, click **Verify Handoff PIN** on *High-Waist Pleated Skirt* (enter demo PIN `482915`), and display the auto-generated **Digital Breakdown Receipt** (`₱320` price, `-₱32` 10% platform fee, `₱288` net seller payout).
4. **Student Council Donations:** Switch to **Donate**, pledge an item, then switch the top demo bar to **WMSU Student Council** to confirm campus intake and log internal external turnover.
5. **Admin KPIs:** Switch to **ReWear Admin** to show live GMV, 10% platform revenue, CSAT, and ID verification approval.
