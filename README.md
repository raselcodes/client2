# Kindred – Social Development Events Platform

Live site: https://YOUR-SITE.vercel.app  (replace after deploying)

## Features
- Create, update and delete your own community service events
- Browse upcoming events only (past dates are filtered out by the API)
- Join an event with one click; see everything you joined sorted by date
- Email/password and GitHub login with BetterAuth, plus profile update
- JWT-protected Express API, light/dark theme and loading skeletons

## Premium subscriptions

1. Create a recurring Price in Stripe and copy its `price_...` ID (not the Product ID).
2. Copy `server2/.env.example` to `server2/.env` and set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`, and `MONGODB_URI`. Keep Stripe and ImageBB API keys on the server only.
3. Set `CLIENT_URL=http://localhost:3000` for local development. The backend defaults to port `8000`; the client uses `NEXT_PUBLIC_SERVER_URL=http://localhost:8000`.
4. Run `npm run dev` in both `server2` and `client2`, then open `/plans` and subscribe.
5. To sync cancellations and subscription changes locally, run `stripe listen --forward-to localhost:8000/billing/webhook` and put its `whsec_...` value in `STRIPE_WEBHOOK_SECRET`.

The success page verifies the Checkout Session against Stripe. Successful subscriptions set `isPremium` on the Better Auth user, and the signed webhook keeps that status in sync with subscription changes. Stripe-hosted Checkout redirects to a Stripe URL, so this flow does not need a publishable key or `@stripe/stripe-js`.

Event image uploads use the authenticated `/images/upload` backend endpoint. Set `IMGBB_API_KEY` in `server2/.env`; the key is never sent to the browser.
