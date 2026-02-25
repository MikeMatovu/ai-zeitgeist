# AI Zeitgeist

An autonomous, daily-refreshing AI news intelligence board. Dark glassmorphism meets terminal intelligence — think Linear.app meets a Bloomberg terminal.

Powered by **Gemini AI** with Google Search grounding for real-time news intelligence, stored in **Supabase**, and deployed on **Vercel** with automated daily cron refreshes.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS + CSS custom properties
- **AI:** Google Gemini (gemini-2.0-flash) with Google Search grounding
- **Database:** Supabase (PostgreSQL)
- **Charts:** Recharts
- **Icons:** Lucide React

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Get a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Create an API key
3. Copy it for the next step

### 3. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to the **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Settings > API** to find your project URL, anon key, and service role key

### 4. Configure environment variables

Copy `.env.local` and fill in your values:

```env
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
CRON_SECRET=a_random_secret_string_for_securing_cron
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On first visit, click the refresh button to fetch your first vibe data.

## Deploy to Vercel

1. Push your repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add all environment variables in the Vercel dashboard
4. The cron job (`vercel.json`) will automatically trigger `/api/cron` daily at 7am UTC

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/cron` | GET | Daily refresh trigger (requires `Authorization: Bearer <CRON_SECRET>`) |
| `/api/refresh` | POST | Manual refresh — bypasses cache, calls Gemini directly |
| `/api/history` | GET | Returns last 7 days of vibe snapshots |
