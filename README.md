# NyumbaFind

A rental property listing platform built for Nairobi, connecting landlords and tenants directly with zero broker fees and verified listings.

## The Problem

Nairobi's rental market is broken. Tenants scroll through fake listings, pay broker fees ranging from KES 1,000 to 5,000, get ghosted by agents, and waste 2 to 4 weeks just to find a place to live. Landlords on the other hand struggle to reach genuine tenants and end up relying on middlemen who add cost without adding value.

The people who suffer most are young professionals, students, and families moving to the city. They deserve a faster, cheaper, and more honest way to find a home.

## The Solution
https://nyumba-find.vercel.app

NyumbaFind is a web platform where landlords post verified rental listings and tenants browse, search, and contact them directly. Every listing goes through a verification process so tenants can trust what they see. The map-based interface makes it easy to explore neighborhoods, and real-time messaging removes the friction of back-and-forth phone calls.

No brokers. No hidden fees. No fake photos.

## Key Features

* **Search and filters** — narrow results by price, bedrooms, location, and water availability
* **Interactive map with clustering** — explore listings geographically with Leaflet-powered maps
* **Verification badges** — every verified listing displays a trust indicator
* **Landlord dashboard** — manage listings, track inquiries, and boost visibility
* **Real-time messaging** — tenants and landlords communicate directly on the platform
* **Notifications** — stay updated on new messages, listing activity, and saved search matches
* **Saved listings** — bookmark properties and compare them later
* **Image upload with drag-and-drop reordering** — landlords arrange photos in the order that matters
* **Listing boosts** — promote listings to reach more tenants
* **Admin panel** — moderate listings, manage users, and oversee platform health

## Tech Stack

* Next.js 16.2.6 with TypeScript
* Tailwind CSS for styling
* Supabase (PostgreSQL, Auth, Storage)
* Leaflet for interactive maps
* Framer Motion for animations
* DeepSeek V4 Pro and Qwen CLI for agentic development

## Agentic Workflow

NyumbaFind was built using an agentic development approach powered by DeepSeek V4 Pro and Qwen CLI. The AI agent handled code generation, debugging, and iteration across 26 merged pull requests. The human contributor focused on architecture decisions, UX design, verification logic, and product direction.

This was not a case of generating an entire codebase in one prompt. It was a structured collaboration where the agent executed implementation tasks while the human maintained oversight over product quality and system design.

## Baseline Comparison

| | Manual House Hunting | NyumbaFind |
|---|---|---|
| Time to find a rental | 2 to 4 weeks | Same day |
| Cost to tenant | KES 1,000 to 5,000 in broker fees | Free |
| Listing trust | Unverified photos and descriptions | Verified listings with badges |
| Landlord access | Through agents and middlemen | Direct contact with tenants |
| Search experience | Scattered WhatsApp groups and physical visits | Filtered search with map view |

## Getting Started

### Prerequisites

* Node.js 18 or later
* pnpm
* A Supabase project with PostgreSQL, Auth, and Storage enabled

### Installation

Clone the repository:

```bash
git clone https://github.com/David-Samson401/nyumbafind.git
cd nyumbafind
```

Install dependencies:

```bash
pnpm install
```

Create a `.env.local` file in the project root with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

The project follows Next.js App Router conventions. The `app` directory contains routes and page components. Reusable UI components live in `components`. Supabase client setup and utilities are in `lib`. Database types and migrations are managed through Supabase.

## License

This project is licensed under the MIT License.

## Acknowledgments

Built for the micro1 Frontier Engineering Challenge 2026. Developed with DeepSeek V4 Pro and Qwen CLI as part of an agentic engineering workflow.
