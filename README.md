# Alayo Woodcraft

ALAYO WOODCRAFT delivers quality structural carpentry, general woodwork, custom furniture, installations and finishing. We combine skilled craftsmanship, durable materials and attention to detail to create strong structures and beautiful woodwork built to last.

Production-oriented Next.js and Supabase platform for Alayo Woodcraft.

## Local setup

1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and add Supabase values.
3. Apply every SQL file in `supabase/migrations` in timestamp order, or link the intended project and run `supabase db push`.
4. Create a Supabase authentication user, then add an administrator profile:
   `insert into public.profiles (id, full_name, role) values ('USER_UUID', 'Administrator', 'admin');`
5. Run `npm run dev`.

## Security

- Never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code.
- Public content is limited to active services, published projects, published testimonials and the `public_business_settings` view.
- Public enquiries are submitted through a validated database function; database records remain private to authenticated staff/admin users.
- Administrative routes require a Supabase session and a matching `profiles` role of `admin` or `staff`. Only admins can manage profile roles.
- The migrations create public image buckets for projects/services/brand assets and a private settings bucket for signature files, with file-size/type restrictions.
- Database functions handle quotation saving/number assignment, invoice conversion/payment recording and project image ordering.

## Scripts

- `npm run dev` - development server
- `npm run build` - production build
- `npm run lint` - lint
- `npm test` - unit tests

## Deployment

Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and the production `NEXT_PUBLIC_SITE_URL` in the hosting provider. Apply the migrations to the intended Supabase project before deploying. Create the first authentication user in Supabase Auth and insert its UUID into `public.profiles` with role `admin`; do not use or expose a service-role key in the browser.
