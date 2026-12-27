# Deploying Athar on Vercel

Use the Next.js preset, the repository root and Node 22 or newer. Keep the default output directory. Deploy the updated code including package-lock.json.

1. Create a dedicated [Turso database and read/write token](https://docs.turso.tech/sdk/ts/reference). Do not reuse another application's database.
2. In Vercel → Project → Settings → Environment Variables, set TURSO_DATABASE_URL (libsql://… or https://…), TURSO_AUTH_TOKEN and a long random ADMIN_PASSWORD. Keep these server-side. Use separate databases for preview and production.
3. Redeploy after saving variables. The first visit initializes tables and the sample price configuration. Without Turso credentials the public site is read-only and API requests return 503.
4. Sign in at /admin. Urban and rural pricing, orders, sessions and photos are stored in Turso. The local data folder is excluded from Git. Re-enter approved settings and upload authorized images in the gallery, then save. The application limits encoded cloud photos to 3 MB each. Production images are blurred by default. Set PUBLISH_IMAGES=1 and redeploy only after obtaining permission for all visible images.
5. Check /gallery and test a sample order. Verify it in /admin, then delete the test entry. Check actual prices before disabling demo mode. Monitor database transfer and storage usage, particularly for image-heavy traffic.

Existing local orders and settings are not exported. With no Turso variables outside Vercel, the app uses the local data/athar.sqlite file and data/*.webp. Never commit these files or .env.local.
