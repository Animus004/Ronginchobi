# Ronginchobi by Prabin

A bilingual wedding planning site for Kolkata, West Bengal, Odisha and destination celebrations. Past Memories by Prabin is the photography and film service. The public site and `/admin` share a React SPA deployed as static files on Netlify.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

The local site opens with sample services, rates and gallery concepts. The estimate calculator works with these samples. Connect Supabase to save enquiries and use the admin dashboard.

Copy `.env.example` to `.env.local` and fill in your project values.

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-legacy-anon-key
```

Restart Vite after editing `.env.local`. The frontend exposes both values in its browser bundle. Keep Supabase secret keys, the legacy service-role key and Meta tokens in server-side configuration.

## Set up Supabase

1. Open the project's **SQL Editor** and run [supabase/schema.sql](supabase/schema.sql). It creates the tables, RLS policies and rate validation trigger, adds `leads` to the Realtime publication, and loads example content. Run the seeds on a fresh project. Re-running the script preserves existing rows with the same IDs and restores missing seed rows.
2. In **Authentication → Users**, create a confirmed email/password user for the studio owner. For a studio-only login, turn off public sign-ups in the Supabase Auth settings.
3. Use the following SQL as the project owner. Replace the zero UUID with the studio user's ID from **Authentication → Users**.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where id = '00000000-0000-0000-0000-000000000000'::uuid;
```

4. Sign in at `/admin`. If the user was already signed in before the role change, sign out and back in to refresh the token.
5. Set the business contact details under **Contact settings**, including the WhatsApp number with its country code and the Instagram handle. Empty fields hide the corresponding public links.
6. Update the service prices and replace the sample gallery entries with your content. Use compressed HTTPS image URLs or bundle self-hosted WebP files under `public/media/`. Gallery video accepts public YouTube watch, share, Short or embed URLs and Instagram post or reel URLs. The iframe loads on request and video plays from the external platform. The seed film is hidden until published.

Anonymous visitors can read active services, published gallery rows and public contact settings, and can insert an enquiry. Supabase limits enquiry reads, status changes and content management to users with the trusted admin claim. Quoted prices use flat, daily or per-guest-per-day rates in INR. PostgreSQL validates the selected IDs and price range and stores a catalog snapshot. The saved enquiry retains its original snapshot when rates change.

## Deploy to Netlify

1. Import this repository into Netlify. [netlify.toml](netlify.toml) runs `npm run build`, publishes `dist`, and rewrites SPA routes such as `/admin` to `index.html`.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Netlify environment for the build context, then trigger a deploy. Deploy again after changing either value.
3. Set the production URL as the **Site URL** in Supabase Auth settings. Open `/admin` directly on the deployed origin and sign in.
4. From the public site, submit a test quote and a custom call request. Confirm both appear in the admin inbox and that the configured WhatsApp and Instagram links open the business accounts.

To inspect the production bundle locally, run `npm run build` followed by `npm run preview`.

## Messaging and webhooks

After an enquiry is saved, the site shows its reference UUID and available messaging links. WhatsApp opens with a prefilled message containing the reference and event details. Instagram opens the configured inbox via `ig.me` and passes the reference as `?ref=<lead-id>`. The visitor can copy and paste the same message into that conversation. [Meta ig.me links](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ig-me-links)

The optional integration starts with a Supabase **Database Webhook** on `public.leads` for `INSERT`. Point it at a secured server-side receiver and use `record.id` as the lead reference and deduplication key. The webhook contains contact details, so send it only to a receiver you control. For Instagram, configure a Meta app, a supported professional account, permissions, Ice Breakers for new conversations, and a webhook endpoint. Subscribe to the message, postback and referral events described by Meta. Match the inbound `referral.ref` to `record.id` server-side. Keep Meta secrets on the server. [Supabase Database Webhooks](https://supabase.com/docs/guides/database/webhooks) · [Instagram Messaging API](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/)

## Homepage scroll

The homepage mounts `SmoothScroll` around the chapter sections in `src/App.jsx`. Lenis, GSAP and ScrollTrigger come with the existing dependencies. The GSAP ticker drives Lenis, touch input stays native, and the operating system’s reduced-motion setting disables the handoffs and parallax.

Each chapter has a stationary `data-chapter` container. Its `data-chapter-exit` detail shares a scrubbed timeline with the next chapter’s `data-chapter-enter` heading and `data-chapter-detail` copy. To add a chapter, use those attributes and register its knot in `src/components/ScrollThread.jsx`. Normal fragment links work with the scroll controller. The admin route owns its native scroll.

The five illustrations in `WeddingMotifs.jsx` follow the homepage's golden thread. Place a `MotifDock` beside a section heading to set a landing point. `connectMotifJourney` measures those points on ScrollTrigger refresh and moves one decorative carrier as the page scrolls. With reduced motion, each illustration sits beside its own heading.

The photo transitions pair a `data-print-from` frame with a matching `data-print-to` frame. The opening gaye holud print becomes the Heritage photograph, stays beside the service cards, and moves from its sticky frame into the centre of the mustard album. `AlbumSpread` opens three prints at the end of Services, Gallery and the quote builder, then sends one into the next chapter. The Gallery handoff lands on its clickable featured photo and follows the selected filter. The reduced-motion layout shows the landing photographs in their chapter frames.

## Sample images

The compressed assets in [public/media](public/media) were made with built-in image generation. The scene briefs were a Bengali couple beneath rajbari marigolds, a bridal portrait in a North Kolkata rajbari, a marigold-and-banana-leaf gaye holud setup, and an ivory-floral wedding mandap on the Odisha coast.
