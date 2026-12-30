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

## Uploaded media

Admin uploads are stored under `MEDIA_ROOT`. Public URLs do not depend on it:

| URL | Folder under `MEDIA_ROOT` |
|---|---|
| `/images/property/…` (property images and floor plans) | `images/property/` |
| `/images/reviews/…` | `images/reviews/` |
| `/brochures/property/…` | `brochures/property/` |

Static site images stay in `public/` and are part of the repository.

Uploaded images are converted to WebP by `lib/server-image-optimizer.ts`:

| Upload | Longest side | WebP quality |
|---|---|---|
| Property photo | 2560px | 82 |
| Floor plan | 3200px | 92, or lossless for PNG/GIF when that is smaller |
| Review | 1600px | 80 |

A WebP upload is stored as sent when it fits the size limit, carries no
metadata, and re-encoding would save less than 10%. Otherwise the original is
not kept. PDFs are stored unchanged. Run the tests with `npm test`.

Limits: 10 MB, 60 megapixels (30 for AVIF); animations 150 frames and 30 megapixels in total.
One image is processed at a time and at most 8 image uploads are accepted at
once. These limits are per server process.

Brochures (20 MB at most) are screened by `lib/server-pdf-check.ts` and stored
unchanged. Damaged, password-protected and restricted files are refused, as are
files with scripts, attachments, launch actions or forms that submit data. This
is a screen, not a virus scanner: upload only files from a trusted source.
Pasted brochure links are not checked. The public download is named
`<property>-brochure.pdf`; browsers ignore that name for links to other sites.

### Local development

Leave `MEDIA_ROOT` unset: uploads go to `public/`. To try a separate folder,
set it in `.env`. Files already in `public/` keep being served.

### Vercel (demos)

`MEDIA_ROOT` is not needed. Files committed under `public/` are served as usual.
The dashboard disables uploads, because Vercel cannot store
files. To add media: upload in local development, then commit and push the files
in `public/`. If local development and the demo share a database, new records
show broken images on the demo until that push is deployed.

### VPS

`MEDIA_ROOT` must be an absolute path outside the project, on a persistent disk.
Without it, uploads fail and only files present in `public/` are served.

```bash
sudo mkdir -p /var/lib/citylight-media/{images/property,images/reviews,brochures/property}
sudo chown -R <app-user>: /var/lib/citylight-media

# Once, from the project folder: copy the existing uploads. -n keeps newer files.
cp -Rn public/images/property/. /var/lib/citylight-media/images/property/
cp -Rn public/images/reviews/. /var/lib/citylight-media/images/reviews/
cp -Rn public/brochures/property/. /var/lib/citylight-media/brochures/property/
```

Set `MEDIA_ROOT=/var/lib/citylight-media` for the `next start` process.

- Let the Next.js server handle these three URL prefixes. A reverse proxy that
  serves them from disk itself must also allow for files still in `public/`.
- Allow uploads of at least 25 MB, for example `client_max_body_size 25m;` in
  Nginx. Brochures can be 20 MB.
- Include `MEDIA_ROOT` in backups.
- A file that is also in `public/` is served from there, even after cleanup,
  until it is removed from the deployment.

## Media cleanup

The site never deletes uploaded files: replacing an image, or deleting a
property or review, only changes the database. Unused files are found by a
command in `city-light-server`, which needs `DATABASE_URL` and the folder:

```bash
# Lists unused uploads older than 7 days. Changes nothing.
npm run media:orphans -- --media-root /var/lib/citylight-media

# After checking the list: moves them to <media root>/.trash/<time>/.
npm run media:orphans -- --media-root /var/lib/citylight-media --apply
```

`--min-age-days` changes the age (at least 1). To restore a file, move it back to
the same place under the media root. Empty the trash by hand once the site has
been checked; until then no space is freed. Use the database that serves that
folder. Do not save properties or reviews while `--apply` runs.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Static images

After adding images under `public/`, run:

```bash
npm run images:optimize              # list what would change
npm run images:optimize -- --apply   # write, update references, remove originals
```

Admin upload folders and logos are skipped, and social preview images keep their
format. An image with no literal reference in the code is not renamed. Sizes are
set in `scripts/optimize-static-images.mjs`; if a small image starts being shown
larger, raise its limit and restore the original from git.
