This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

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

## Language configuration

The app defaults to Persian (`fa`, right-to-left). Set `NEXT_PUBLIC_APP_LOCALE=en` before building to deploy the English, left-to-right version. Restart the dev server after changing the setting locally.

Use `useTranslation()` in React components and `translate()` in shared helpers. Add matching keys to `src/i18n/messages/fa.ts` and `src/i18n/messages/en.ts`. Interpolated messages use numbered placeholders, such as `{0}` for the first value passed after the key.

## Public search metadata

Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin before building. The public overview is available at `/about`. Next.js uses that origin for the page's canonical URL, Open Graph URL, and sitemap. Dashboard and account pages emit `noindex`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
