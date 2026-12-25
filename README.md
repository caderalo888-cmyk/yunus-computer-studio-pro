# Yunus Computer Studio Pro — Main Web App

This repository contains the first production-oriented web application source, built with React, TypeScript, Firebase Authentication, Firestore and Cloud Functions.

## Included and working modules
- Firebase email/password login and Employee self-registration.
- Server-created 7-day trial profile (Cloud Function; client cannot write the profile).
- Admin role via Firebase custom claim; Admin is lifetime free.
- Payment request submission for bKash, Nagad and Rocket with transaction ID.
- Server-side Admin payment approval/rejection functions.
- Customer and order creation/listing backed by Firestore.
- Passport photo sheet PNG generator with configurable dimensions and copies.
- CV basic print-to-PDF.
- Education question draft generator from user-pasted textbook chapter text.
- Government job links and responsive dashboard.

## Important boundaries
- This is the main source project, not a fake UI-only mockup. However, some planned studio modules are clearly marked as not yet implemented: AI background removal/face crop, full PDF editing, advanced image tools, audio tools, complete stock/accounting reports, full CV templates, Admin branding/permissions UI, and the Education built-in textbook library.
- The question generator uses text pasted by the user. It does not contain all NCTB textbooks and does not claim AI-level factual accuracy.
- Payment is manual transaction-ID submission plus Admin review. Automatic bKash/Nagad/Rocket checkout requires merchant credentials and provider approval.
- Firebase project setup and deployment are required before real login/cloud data works.
- For real employee access control, deploy Firestore rules and Cloud Functions. Do not rely on hiding buttons in the browser as security.

## Setup (no terminal preferred)
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Authentication > Email/Password.
3. Create Firestore Database.
4. Register a Web App and copy its Firebase config.
5. Copy `.env.example` to `.env.local` and fill the values.
6. Install Node.js 20+ on your computer.
7. In the project folder run `npm install`, then `npm run build`.
8. Install Firebase CLI, sign in, run `firebase use --add`, then deploy rules/functions/hosting with `firebase deploy`.
9. Create the first account from the website. In Firebase Console > Authentication, copy its UID.
10. On a trusted terminal with Firebase Admin credentials, run `node scripts/set-admin.js USER_UID` to grant the Admin custom claim. The Admin profile document can then be set to `{ role: "admin" }` from a trusted Admin SDK script or console. Never expose service-account credentials in the website.

## Hosting with GitHub + Vercel
Vercel can build the Vite frontend from GitHub with `npm run build` and output folder `dist`. Set all `VITE_FIREBASE_*` and payment-number environment variables in Vercel Project Settings. Firebase Cloud Functions still need to be deployed separately with Firebase CLI.

## Environment variables
See `.env.example`.

## Security notes
- `firestore.rules` blocks client writes to user profiles and payment request updates.
- `createEmployeeProfile` creates a trial exactly once, using server timestamp.
- Admin approval runs in Cloud Functions and sets subscription expiry.
- Configure Firebase App Check, email verification, password reset and abuse protections before public launch.
