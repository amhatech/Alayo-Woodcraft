# Alayo Woodcraft

Production-oriented Next.js and Supabase platform for Alayo Woodcraft.

## Local setup

1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and add Supabase values.
3. Run `supabase/migrations/202612160001_initial.sql` in the Supabase SQL editor.
4. Create a Supabase authentication user, then add an administrator profile:
   `insert into public.profiles (id, full_name, role) values ('USER_UUID', 'Administrator', 'admin');`
5. Run `npm run dev`.

## Security

- Never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code.
- Public data is restricted to active services, published projects and published testimonials.
- Enquiries permit public-safe inserts but private enquiries require administrator authentication.
- Admin records require a matching profile role of `admin` or `staff`.
- Create storage buckets and upload policies separately in Supabase Storage.

## Scripts

- `npm run dev` - development server
- `npm run build` - production build
- `npm run lint` - lint
- `npm test` - calculation tests

## Deployment

Set environment variables in Vercel, apply the database migration, and deploy from the repository root.
