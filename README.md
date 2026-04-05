# IEEE SB PENS

Landing page + dashboard system untuk IEEE Student Branch Politeknik Elektronika Negeri Surabaya.

## Tech Stack

- Next.js `16.2.2` (App Router)
- TypeScript
- Tailwind CSS v4
- Firebase (Auth + Firestore)
- Cloudinary (image upload via server route)

## Main Features

### Landing Page
- Hero, About, News, Achievements, Publications, Recent Activities, Members, Divisions, Footer
- Data dinamis untuk:
  - News
  - Activities (published events)
  - Members publik
  - Publications
  - Landing overview content
- `View All` pages:
  - `/news`
  - `/activities`
  - `/members`
  - `/publications`

### Dashboard (Role-based)
- Role: `anggota` dan `koor`
- Modul:
  - Overview
  - Manajemen Anggota
  - Manajemen Kas
  - Rekap Kontribusi
  - Prestasi Anggota
  - Events & Workshop
  - Settings (theme, profile, photo upload, password)
- Modul tambahan:
  - WebDev content management (overview/news/achievements)
  - Manajemen Publications (koor only)

### Upload
- Upload gambar lewat API server + Cloudinary:
  - Profile photo
  - News images
  - Landing overview images
- Auto-upload saat file dipilih.

## Project Structure (high level)

```txt
src/
  app/
    api/
      dashboard/
      public/
      upload/
    dashboard/
    news/
    activities/
    members/
    publications/
  components/
  context/
  lib/
```

## Environment Variables

Isi `.env.local`:

```bash
# Firebase client
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Firebase admin (server)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Cloudinary
CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
```

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run start
```

## Notes

- Next.js 16: middleware/proxy behavior mengikuti file `src/proxy.ts`.
- Untuk histori pengerjaan detail, lihat `PROJECT_HISTORY_HANDOFF.md`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
