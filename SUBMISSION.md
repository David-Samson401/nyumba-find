# NyumbaFind Submission Document

Supporting document for the micro1 Frontier Engineering Challenge 2026.

Live: [https://nyumba-find.vercel.app](https://nyumba-find.vercel.app)
Source: [https://github.com/David-Samson401/nyumba-find](https://github.com/David-Samson401/nyumba-find)

## Improvement Changelog

The project evolved through a series of focused iterations, each driven by a specific observation about what Nairobi renters actually need.

**Baseline.** The starting point was a basic listing form and display page. Landlords could post a property and tenants could see it. There were no filters, no map, and no way to tell whether a listing was trustworthy. It worked, but it did not solve the real problem.

**Iteration 1: Water availability filter.** In Nairobi, consistent water supply is a dealbreaker for renters. We added a dedicated filter so tenants can exclude listings that do not meet this basic requirement. This was a small change with outsized impact because it reflects how people actually think about housing in this city.

**Iteration 2: Interactive map with clustering.** Browsing a list of addresses does not tell you where a property actually is. We integrated Leaflet with marker clustering so tenants can visually explore neighborhoods, see listing density, and get a feel for the area before committing to a visit.

**Iteration 3: Verification badges.** After reviewing early usage patterns, it became clear that trust was the primary pain point, not just convenience. We introduced verification badges on listings that pass a validation check, giving tenants a visible signal that the property and its details are legitimate.

**Iteration 4: Real-time messaging.** Contacting landlords through external channels was a friction point. We built in-app messaging so tenants and landlords can communicate directly on the platform, keeping the conversation in one place and removing the need to exchange phone numbers upfront.

**Iteration 5: Push notifications.** Messaging only helps if people see the replies. We added notifications so both parties get alerted when a new message arrives, reducing response times and keeping conversations moving.

**Final: MVP assembly.** The last phase combined all working changes into a cohesive product. This included drag-and-drop image reordering for landlords, listing sharing with Open Graph images, a landlord dashboard with performance metrics, an admin panel for moderation, and rate limiting for production stability. The result is the live MVP deployed on Vercel.

All changes were delivered across 26 merged pull requests on the `feature/mvp-gap-closure` branch.

## Reproduction Guide

### Prerequisites

* Node.js 18 or later
* pnpm
* A Supabase project with PostgreSQL, Auth, and Storage enabled

### Steps

Clone the repository and move into the project directory:

```bash
git clone https://github.com/David-Samson401/nyumba-find.git
cd nyumba-find
```

Check out the feature branch:

```bash
git checkout feature/mvp-gap-closure
```

Install dependencies:

```bash
pnpm install
```

Create a `.env.local` file in the project root and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app should be fully functional with your Supabase backend.

### Environment Variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anonymous key for client-side access |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for server-side operations |

## Agent Trajectories

NyumbaFind was built through a structured collaboration between a human developer and AI agents powered by DeepSeek V4 Pro and Qwen CLI. The agent handled code generation, debugging, and iterative refinement. The human focused on architecture, UX decisions, and product verification.

Below are two representative trajectories that illustrate how this workflow operated in practice.

### Trajectory 1: Message Delete Button Visibility

**Context.** The messaging interface had a delete button positioned below each text message. This placement was visually awkward and made the UI feel cluttered. The goal was to remove the persistent delete icon and make it appear only on hover, keeping the interface clean while preserving the functionality.

**Prompt.** The developer described the problem to Qwen CLI: remove the delete icon from its current position below the message text and implement a hover-only visibility pattern so the button appears when the user mouses over the message area.

**Agent action.** The agent analyzed the messaging component, identified the delete button element, and refactored it to use a hover-based visibility pattern. The change touched the message display component and adjusted the layout to accommodate the new interaction model.

**Verification.** A screen recording captured the before and after state. The delete button was no longer visible by default and appeared cleanly on hover. The fix worked as intended and was committed in PR #5658bc5.

**Outcome.** The change was kept and shipped to the live MVP. This trajectory demonstrates a typical pattern: the human identifies a UX problem, the agent implements the fix, and the human verifies the result visually before merging.

### Trajectory 2: Map Clustering and Filter Integration

**Context.** The initial Leaflet map implementation displayed individual markers for each listing. As the number of listings grew, the map became cluttered and hard to read, especially in dense areas of Nairobi. The goal was to add marker clustering so nearby listings group together at lower zoom levels, and to integrate the existing search filters with the map view.

**Prompt.** The developer asked the agent to add clustering support to the map and connect it with the filter system so that filtered results are reflected on the map in real time.

**Agent action.** The agent installed `leaflet.markercluster` and `react-leaflet-cluster`, refactored the map component to wrap markers in a clustering layer, and wired the filter state to the map's data source. This required coordinating changes across the filter bar, the map component, and the listing data fetch logic.

**Verification.** The developer tested the map with various filter combinations and zoom levels. Markers clustered correctly at lower zoom and expanded into individual pins when zoomed in. Filter changes updated the map markers without a page reload.

**Outcome.** The change was committed across multiple PRs including map clustering support and filter integration. This trajectory shows how the agent handled a multi-file feature that touched dependencies, component logic, and state management, while the human directed the scope and validated the user experience.
