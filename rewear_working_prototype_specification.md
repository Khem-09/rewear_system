# ReWear — Working Prototype Specification

**Venture:** ReWear (Verified WMSU Student Secondhand Clothing Marketplace)

**Target Launch Scope:** Western Mindanao State University (WMSU), Zamboanga City

**Deployment Target:** Vercel (Static Site — Free Hobby Plan)

**Tech Stack:** HTML5, Bootstrap 5 (CDN), Custom CSS, Vanilla JavaScript, `localStorage` Persistence

## 1. Core Business & Trust Rules (Built into the UI)

* **Platform Fee (10% on Completed Sales):** Listing clothes is 100% free. A **10% service fee** applies only when a campus handoff is verified and completed. The Sell form displays a live fee and net seller payout preview (e.g., ₱300 item → ₱30 fee → ₱270 net payout).

* **Anti-No-Show Reservation Rule:** Reserving an item is free, locks the listing as `Reserved`, and schedules a verified WMSU campus handoff. Buyers may cancel free of charge at least **4 hours before** the meetup. Unexcused no-shows lower the user's public **Reliability Score** and issue a strike; **2 strikes** trigger a temporary reservation hold.

* **Terms & Agreement Enforcement:** Both the **10% Platform Fee** (for sellers) and the **4-Hour Cancellation / 2-Strike No-Show Policy** (for buyers) are presented as a mandatory **Terms & Agreement** checkbox with a clickable *"View Full Terms"* modal before publishing a listing or confirming a reservation.

* **Digital Breakdown Receipt:** Every completed campus handoff automatically generates a viewable **Transaction Breakdown Receipt** showing the item price, 10% ReWear platform fee, net seller payout, payment method, and verified WMSU handoff details.

* **Optional Donation Model (WMSU Student Council):** ReWear does not coordinate directly with external barangays or charities. Students can optionally pledge wearable clothes to active **WMSU Student Council** drives; the Student Council receives campus drop-offs and handles external relief coordination internally.

## 2. User Roles & Demo Role Switcher

A slim **Demo Role Switcher Bar** at the top of the app allows evaluators to test every role instantly without logging in and out, alongside a **Reset Demo Data** button.

1. **Guest (Unverified Visitor)**

   * Browse listings, search, filter, and view product details.

   * Prompted to complete WMSU Student Verification before reserving, messaging, listing, or donating.

2. **Verified WMSU Student (Dual Buyer & Seller)**

   * Unified account (default demo persona: *Zhia M., BSCS — WMSU*) able to buy, sell, message peers, complete campus handoffs, view transaction receipts, and optionally donate via the Student Council.

3. **WMSU Student Council Officer (Donation Partner Portal)**

   * Manages active campus donation drives, verifies incoming student drop-offs via Reference Code, and logs internal batches for external relief turnover.

4. **ReWear Admin (Trust, Safety & Pilot KPIs)**

   * Approves/rejects pending WMSU student ID verifications, reviews no-show/listing reports, and monitors live pilot KPIs.

## 3. Modules & Functions by User Role

### A. Verified WMSU Student Modules

* **1. Homepage & Campus Trust Overview**

  * WMSU-focused hero banner, quick category cards, "How Safe Campus Handoff Works" 3-step guide, featured verified listings, and a compact WMSU Student Council donation drive banner.

* **2. WMSU Student Verification Modal**

  * Simulated onboarding with `@wmsu.edu.ph` email, College/Department selection, and Student ID upload.

  * Displays **Verified WMSU Student** badge, star rating, and **Reliability Score** (e.g., *100% Handoff Rate · 0 No-Shows*).

* **3. Browse & Discovery Marketplace**

  * Live keyword search, category filter, size pills (`XS`–`XL`), condition filter, interactive price range slider, WMSU pickup zone filter, and sorting (`Recently Listed`, `Price: Low to High`, `Price: High to Low`).

  * Real clothing photos, **WMSU Verified** tags, Wishlist toggle, and live status badges (`Available`, `Reserved`, `Sold`).

* **4. Product Details, Sizing & Trust Card**

  * Multi-photo gallery, **Exact Garment Measurements** (chest, length, waist in inches/cm), and **Hygiene & Condition Checklist** (*Freshly washed, Stain-free, Smoke-free, Flaws disclosed*).

  * Verified Seller Card (College/Dept, star rating, no-show history).

  * Interactive **Message Seller** modal with quick student prompts and live chat replies.

* **5. Anti-No-Show Reservation, Campus Handoff & Breakdown Receipt Flow**

  * **Reserve Item Modal:** Select approved WMSU campus handoff point (*WMSU Main Gate, University Library Lobby, CCS Building, Student Council Booth*), date/time slot, and payment method (*Cash on Handoff / GCash*).

  * **Buyer Terms & Agreement:** Mandatory checkbox acknowledging the **4-hour free cancellation window** and **2-strike no-show policy**, with a clickable *"View Terms & Agreement"* modal.

  * Locks listing as `Reserved` and generates a **6-Digit Handoff PIN & QR Code** along with an initial **Reservation Summary**.

  * **Handoff Completion & Digital Breakdown Receipt:** Seller verifies buyer's PIN (or confirms handoff) to mark the item `Sold`. This automatically generates a **Digital Breakdown Receipt Modal** (Receipt ID, Date/Time, Verified Buyer & Seller, Campus Handoff Spot, Item Price, **10% ReWear Platform Fee**, **Net Seller Payout**, and Payment Method) with a *Print / Save Receipt* option, followed by a **Post-Handoff CSAT & Star Rating** prompt.

* **6. Sell / Create Listing Module**

  * Photo uploader (local upload or demo presets), category-specific required measurements, mandatory hygiene checklist, flaw disclosure, condition grade, preferred WMSU handoff zones, and live **10% Fee / Net Payout Calculator**.

  * **Seller Terms & Agreement:** Mandatory checkbox agreeing to honest item disclosure and the **10% platform fee on completed handoffs** (free to list), with a clickable *"View Terms & Agreement"* modal.

  * Working **Preview Listing** modal and **Publish Listing** action that immediately adds the item to Browse.

* **7. Optional Donate Module (WMSU Student Council)**

  * Select an active WMSU Student Council drive, enter item details, confirm wearable/hygiene standards, and choose a campus drop-off slot.

  * Generates a **Student Council Drop-Off Slip (Reference ID + QR Code)** and tracks pledge status.

  * **One-Click "Donate Unsold Item":** Sellers can convert unsold listings in *My Account* into a Student Council pledge without retyping details.

* **8. My Account Dashboard**

  * **My Listings:** Manage `Available`, `Reserved`, and `Sold` items; verify buyer Handoff PINs; view **Breakdown Receipts** for sold items; relist cancelled items; or donate unsold items.

  * **My Reservations:** View upcoming campus meetups, open Handoff PIN/QR, view **Breakdown Receipts** for completed purchases, cancel within policy, report no-shows, or submit ratings.

  * **My Donations:** Track status (`Pledged` → `Received by Student Council` → `Turned Over for External Relief`).

  * **Messages Inbox:** View and reply to buyer/seller chats.

  * **Wallet & Impact Summary:** Total ₱ recovered (net of 10% fee), items rehomed, and current Reliability Score.

### B. WMSU Student Council Officer Modules

* **1. Active Drives Manager:** Create or toggle active campus donation drives, accepted item categories, and booth hours.

* **2. Incoming Drop-Off Queue:** View pending student pledges, verify physical hygiene/wearability at the booth, and confirm Reference Codes to mark items `Received on Campus`.

* **3. External Turnover Log:** Mark collected batches as `Turned Over for External Coordination` (recording internal notes without connecting barangays directly to ReWear).

### C. ReWear Admin Modules

* **1. WMSU ID Verification Queue:** Review pending student ID submissions and click **Approve** or **Reject** to toggle verified status live.

* **2. Trust & No-Show Moderation:** View flagged listings or no-show reports and issue warnings or temporary reservation holds.

* **3. Live Pilot Metrics Dashboard:** Real-time counters computed from app state—Verified Students, Active Listings, Completed Transactions, Gross Merchandise Value (GMV in ₱), Platform Revenue (10% in ₱), No-Show Rate (%), and Items Donated via Student Council.

## 4. Technical Architecture & File Structure

```
rewear-prototype/
├── index.html        # Semantic layout, Demo Role Switcher, all views & Bootstrap 5 modals
│                     # (Reservation, Messaging, Handoff PIN/QR, Terms & Agreement, Breakdown Receipt)
├── css/
│   └── styles.css    # Custom ReWear Figma design tokens & responsive overrides
└── js/
    ├── data.js       # Pre-seeded WMSU listings, users, chat, active reservation & SC drive
    └── app.js        # Filtering, state management, receipt generation, localStorage sync & role views
```

### Visual Design Tokens (Matching Figma Prototype)

* **Canvas Background:** Warm Cream `#FAF7F2`

* **Primary Brand / Buttons / Footer:** Muted Plum `#56475C`

* **Condition & Verified Badges:** Soft Sage `#CFD9C6`

* **Accent Cards / Highlights:** Warm Peach `#FCDAB7`

### Pre-Seeded Demo Data (Ready for Live Pitch)

* **10–12 WMSU Clothing Listings** with real garment photos, ₱150–₱450 pricing, exact measurements, and hygiene checklists.

* **Verified WMSU Profiles** across departments (*Zhia M. — CCS*, *Mia R. — CLA*, *Carlo D. — COE*, *Aira T. — CN*).

* **1 Active Reservation** with a ready-to-test 6-digit Handoff PIN + **1 Completed Sale** with a viewable Breakdown Receipt.

* **1 Sample Buyer/Seller Chat Thread** in the Messages Inbox.

* **1 Active WMSU Student Council Drive** with 2 pending student donation pledges.

* **1 Pending Student ID Verification** in the Admin queue for live approval demo.