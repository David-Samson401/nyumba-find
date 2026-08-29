# NyumbaFind MVP — Implementation Checklist

> **Created:** 2026-08-16
> **Goal:** Close all gaps before market launch
> **Status:** All Critical work is complete. The remaining MVP backlog begins with Important items.
> **Priority:** 🟠 Important → 🟡 Should-Have

---

## 🟠 IMPORTANT — Users Will Notice

### 6. Persist Profile Settings to Database
- [x] Create migration: add to `profiles` table:
  - `email_notifications` boolean default true
  - `push_notifications` boolean default true
  - `sms_alerts` boolean default false
  - `language` text default 'English'
- [x] In `app/profile/page.tsx`:
  - Fetch settings on load from `profiles` table
  - Save on toggle change: `supabase.from('profiles').update({...}).eq('id', user.id)`
  - Show saving indicator
- [ ] Test: change setting → refresh → verify it persists

### 7. Connect Performance Tab to Real Data
- [x] In `app/profile/page.tsx` (Performance tab):
  - Fetch user's listings count from `listings` table
  - Sum total views from `listings.views`
  - Calculate inquiry rate: `conversations / listings * 100`
  - Calculate avg response time from messages timestamps
  - Fetch recent activity from `notifications` table (last 5)
- [x] Remove all hardcoded mock data (`RECENT_ACTIVITY`, stats)
- [ ] Test: verify numbers match actual DB data

### 8. Add Listing Status Management
- [x] In `app/listing/[id]/edit/edit-form.tsx`:
  - Add status dropdown: Available / Occupied / Pending
  - Pass status to `updateListing` action
- [x] In `app/add-listing/actions.ts`:
  - Accept `status` field in `updateListing`
- [x] In `app/dashboard/components/listing-row.tsx`:
  - Show status badge (green=available, amber=pending, red=occupied)
  - Add quick-action buttons: "Mark as Rented", "Mark as Available"
- [x] In `app/page.tsx`:
  - Filter out `status = 'occupied'` from public listing view (in shared `buildListingsQuery`, covers pagination + map)
- [x] Test: mark listing as occupied → verify it disappears from home page

### 9. Add "About the Landlord" Section
- [x] (Already covered in item 3 — landlord info on listing detail page)
- [x] Add response rate calculation
- [x] Add avatar with initials fallback
- [x] Show "Verified" badge if profile is complete

### 10. Add Listing Sharing + OG Images
- [x] In `app/listing/[id]/page.tsx`:
  - Add share button using Web Share API (`navigator.share()`)
  - Fallback: copy link to clipboard with toast notification
  - Add WhatsApp share link: `https://wa.me/?text=...`
- [x] Create `app/listing/[id]/opengraph-image.tsx`:
  - Dynamic OG image with listing photo, price, location, bedrooms
  - Use Next.js `ImageResponse` from `next/og`
- [x] Update `generateMetadata` to include full OG tags
- [x] Test: share on WhatsApp → see rich preview card

### 11. Add Image Lightbox/Gallery
- [x] Install `yet-another-react-lightbox` (or similar)
- [x] In `app/listing/[id]/page.tsx`:
  - Wrap photo grid in lightbox component
  - Enable swipe gestures for mobile
  - Show image counter (1/5)
  - Add zoom capability
- [x] Test: click photo → fullscreen → swipe → close

### 12. Add Legal Pages
- [x] Create `app/terms/page.tsx`:
  - Terms of Service (customize for Kenya rental market)
  - Cover: user obligations, listing accuracy, payment terms, liability
- [x] Create `app/privacy/page.tsx`:
  - Privacy Policy (Kenya Data Protection Act 2019 compliant)
  - Cover: data collected, Supabase hosting, cookies, user rights
- [x] In `app/components/footer.tsx`:
  - Add links to /terms and /privacy
- [x] In `app/signup/page.tsx`:
  - Add checkbox: "I agree to the Terms of Service and Privacy Policy"
- [x] Test: visit /terms, /privacy → verify content is relevant

### 13. Integrate Payment Gateway (M-Pesa)
- [0] Create migration: `transactions` table
  ```sql
  CREATE TABLE transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users ON DELETE CASCADE,
    amount_kes INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('boost_basic', 'boost_premium', 'boost_ultra', 'topup')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    mpesa_receipt TEXT,
    phone_number TEXT,
    listing_id UUID REFERENCES listings(id),
    created_at TIMESTAMPTZ DEFAULT now()
  );
  ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
  -- Add RLS policies
  ```
- [0] Create Edge Function: `supabase/functions/mpesa-stk-push/index.ts`
  - Accept: phone number, amount, listing_id
  - Call Safaricom Daraja API for STK push
  - Store pending transaction
- [0] Create Edge Function: `supabase/functions/mpesa-callback/index.ts`
  - Handle M-Pesa callback
  - Update transaction status
  - Activate boost if payment successful
- [x] In `app/premium/actions.ts`:
  - Replace `activateFreeBoost` with paid flow
  - Trigger STK push → wait for callback → activate boost
- [0] In `app/profile/page.tsx` (Balance tab):
  - Fetch real transactions from DB
  - Show real balance
- [0] Add env vars: `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`
- [0] Test: full payment flow end-to-end

### 14. Add Email Notifications
- [0] Create Edge Function: `supabase/functions/send-email/index.ts`
  - Use Resend API (or SendGrid)
  - Accept: to, subject, html body
- [0] Create email templates (HTML):
  - New message notification
  - Listing boosted confirmation
  - Welcome email
  - Password reset (handled by Supabase already)
- [0] Trigger emails from server actions:
  - New message → email recipient
  - Boost activated → email landlord
- [0] Add env var: `RESEND_API_KEY`
- [0] Test: send message → verify email received

---

## 🟡 SHOULD-HAVE — Competitive Differentiators

### 15. Add Admin/Moderation Panel
- [x] Create migration: add `is_admin` boolean to `profiles` (default false)
- [x] Create migration: `reported_listings` table
  ```sql
  CREATE TABLE reported_listings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
    reporter_id UUID REFERENCES auth.users ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
    created_at TIMESTAMPTZ DEFAULT now()
  );
  ```
- [x] Create `app/admin/page.tsx` — admin dashboard
- [x] Create `app/admin/listings/page.tsx` — manage all listings
- [x] Create `app/admin/reports/page.tsx` — view reported listings
- [x] In `app/listing/[id]/page.tsx` — add "Report Listing" button
- [x] Protect admin routes: check `is_admin` in middleware or page
- [x] Test: report a listing → admin sees it → admin resolves

### 16. Add Cross-Landlord Duplicate Detection
- [x] In `app/add-listing/actions.ts` `createListing`:
  - Before inserting, query ALL listings (not just user's) for similar title + location
  - Use `ilike` for fuzzy title match
  - Show warning if match found: "A similar listing exists. Are you the owner?"
- [x] Test: post duplicate from different account → see warning

### 17. Add Map Clustering + Filters
- [ ] Install `react-leaflet-cluster` or `leaflet.markercluster`
- [ ] In `app/map/map-client.tsx`:
  - Wrap markers in `MarkerClusterGroup`
  - Add filter sidebar: price range, bedrooms, water, neighborhood
  - Add search box on map
  - Show listing preview popup on marker click
- [ ] Test: zoom out → markers cluster → zoom in → markers split

### 18. Add Listing Expiration
- [ ] Create migration: add `expires_at` timestamptz to `listings` (default: now() + 30 days)
- [ ] In `app/page.tsx`: filter `where expires_at > now()`
- [ ] In `app/dashboard/page.tsx`: show "Expires in X days" badge, "Expired" badge
- [ ] Add "Renew Listing" button in dashboard (extends by 30 days)
- [ ] Optional: create Edge Function cron job to notify landlords 7 days before expiry
- [ ] Test: set expires_at to past → listing hidden from home page

### 19. Add SEO Structured Data (JSON-LD)
- [ ] In `app/listing/[id]/page.tsx`:
  - Add `<script type="application/ld+json">` with Product/Offer schema
  - Include: name, price, priceCurrency (KES), availability, image, address
- [ ] Test: run through Google Rich Results Test → no errors

### 20. Add Image Reordering
- [ ] Install `@dnd-kit/core` and `@dnd-kit/sortable`
- [ ] In `app/add-listing/listing-form.tsx`:
  - Make thumbnails sortable via drag-and-drop
  - Update image URL array order on drag end
  - Show "Cover" badge on first image
- [ ] In `app/listing/[id]/edit/edit-form.tsx`:
  - Same drag-and-drop reordering for existing images
- [ ] Test: upload 3 photos → reorder → save → verify order persists

---

## 📋 Summary

| Priority | Count | Estimated Time |
|----------|-------|----------------|
| 🔴 Critical | 5 items | 3-5 days |
| 🟠 Important | 9 items | 7-10 days |
| 🟡 Should-Have | 6 items | 5-7 days |
| **Total** | **20 items** | **15-22 days** |

---

## 🗂️ Migrations Needed

| # | Migration File | Purpose |
|---|----------------|---------|
| 1 | `20260817_increment_views_rpc.sql` | View count RPC function |
| 2 | `20260818_phone_visible.sql` | Phone visibility toggle |
| 3 | `20260819_profile_settings.sql` | Notification/language settings |
| 4 | `20260820_transactions.sql` | Payment transactions table |
| 5 | `20260821_admin_and_reports.sql` | Admin role + reported listings |
| 6 | `20260822_listing_expiration.sql` | Listing expires_at column |

---

## 🔑 Environment Variables Needed

```env
# Rate Limiting (if using Upstash)
UPSTASH_REDIS_URL=
UPSTASH_REDIS_TOKEN=

# M-Pesa (Daraja API)
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
MPESA_SHORTCODE=
MPESA_PASSKEY=
MPESA_CALLBACK_URL=

# Email (Resend)
RESEND_API_KEY=

# Site URL for OG metadata / share links (set in production)
NEXT_PUBLIC_SITE_URL=
```

---

## 📅 Suggested Weekly Plan

**Week 1 — Critical (Days 1-5):**
- Day 1: Fix view count increment (#1)
- Day 2: Wire notification triggers (#2)
- Day 3: Add landlord phone/WhatsApp (#3)
- Day 4: Fix rate limiter (#4)
- Day 5: Add pagination (#5)

**Week 2 — Important Part 1 (Days 6-10):**
- Day 6: Persist profile settings (#6)
- Day 7: Connect performance tab (#7)
- Day 8: Add listing status management (#8)
- Day 9: Add listing sharing + OG images (#10)
- Day 10: Add image lightbox (#11)

**Week 3 — Important Part 2 (Days 11-14):**
- Day 11: Add legal pages (#12)
- Day 12-14: Integrate M-Pesa payment (#13)

**Week 4 — Should-Have (Days 15-21):**
- Day 15: Add email notifications (#14)
- Day 16-17: Add admin panel (#15)
- Day 18: Add cross-landlord duplicate detection (#16)
- Day 19: Add map clustering (#17)
- Day 20: Add listing expiration (#18)
- Day 21: Add SEO structured data (#19) + Image reordering (#20)

---

## ✅ Definition of Done

For each item:
- [ ] Implementation complete
- [ ] Tested locally (manual testing)
- [ ] No console errors
- [ ] Responsive on mobile
- [ ] Edge cases handled (empty states, errors, loading states)
- [ ] Database migration applied (if applicable)
- [ ] Environment variables documented

---

**Good luck! Ship it 🚀**
