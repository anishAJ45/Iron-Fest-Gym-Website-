# Gym App — Starter Scaffold

A single-gym management app: public site + owner dashboard, built with
React + Tailwind (client) and Node/Express + Prisma/Postgres (server).

## How the roles work

- **Website login (`User` table, roles `VISITOR` / `OWNER`)** — anyone can
  create a visitor account to browse the site. This is unrelated to gym
  membership.
- **Gym `Member`** — a separate table with no login at all. Only the owner
  creates these, via the admission form, after someone joins in person.
- There is exactly **one** `OWNER` user, created by the seed script — there's
  no public "sign up as owner" flow.

## Project layout

```
gym-app/
  server/       Express API + Prisma schema
  client/       React + Tailwind frontend
```

## Getting started

### 1. Database
Create a Postgres database (locally, or a free instance on Railway/Neon/Supabase).

### 2. Server
```bash
cd server
cp .env.example .env      # fill in DATABASE_URL, JWT secrets, Razorpay keys
npm install
npx prisma migrate dev --name init
npm run seed               # creates the one owner login + starter plans
npm run dev                 # http://localhost:5000
```
The seed script prints the owner's email/password to your terminal —
log in with it, then change the password later (you'll want to add a
"change password" endpoint before going live).

### 3. Client
```bash
cd client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## Payments (Razorpay)

1. Create a Razorpay account, grab your test Key ID/Secret, add to
   `server/.env`.
2. Set up a webhook in the Razorpay dashboard pointing to
   `https://<your-domain>/api/payments/webhook`, subscribed to the
   `payment.captured` event, and put its signing secret in
   `RAZORPAY_WEBHOOK_SECRET`.
3. The owner clicks "Collect" on the Defaulters page → `createOrder` runs →
   wire up Razorpay Checkout.js in the frontend with the returned
   `order` + `keyId` to actually open the payment popup (not yet wired up
   in this scaffold — see the TODO comment in `Defaulters.jsx`).
4. When Razorpay confirms the payment, it calls your webhook, which flips
   the `Payment` to `PAID` and the `Member` to `ACTIVE`. This is the source
   of truth — never trust a frontend-only "payment succeeded" message.

## What's intentionally NOT built yet

- Password reset / change-password flow
- Member self-service (by design — see roles above)
- Automated "mark as OVERDUE" cron job for payments past due date
  (currently `listDefaulters` just checks `dueDate < now` live)
- File upload for trainer photos (currently a plain `photoUrl` string field)
- Frontend Razorpay Checkout integration (backend order creation is ready)

## Suggested next steps
1. Get `prisma migrate dev` running against a real Postgres instance.
2. Log in as the seeded owner and try the Admission → Members → Defaulters flow.
3. Wire up Razorpay Checkout.js on the Defaulters page.
4. Deploy: client to Vercel/Netlify, server to Railway/Render, DB to Neon/Railway.
