/**
 * True in a Vercel deployment, which cannot store files. Set by
 * `next.config.ts` at build time, so the browser knows before sending anything.
 */
export const uploadsDisabled = process.env.NEXT_PUBLIC_UPLOADS_DISABLED === "1";

/** The dashboard has no language switch, so admin messages carry both. */
export const UPLOADS_DISABLED_MESSAGE =
  "Files cannot be uploaded on this Vercel demo site. / এই Vercel ডেমো সাইটে ফাইল আপলোড করা যায় না।";

export const STORAGE_NOT_CONFIGURED_MESSAGE =
  "File storage is not set up on this server (MEDIA_ROOT). / এই সার্ভারে ফাইল সংরক্ষণের ব্যবস্থা (MEDIA_ROOT) করা হয়নি।";

export const FILES_KEPT_MESSAGE =
  "Uploaded files are kept until media cleanup is run. / মিডিয়া ক্লিনআপ চালানো পর্যন্ত আপলোড করা ফাইলগুলো থেকে যাবে।";

const FORMATS = "JPG, PNG, WebP, GIF or AVIF";

/** Help text under each image picker. Sizes match `server-image-optimizer.ts`. */
export const IMAGE_UPLOAD_HELP = {
  property: `${FORMATS} up to 10MB, saved as WebP, longest side up to 2560px. / সর্বোচ্চ ১০MB; WebP হিসেবে সংরক্ষিত হয়, দীর্ঘতম দিক সর্বোচ্চ ২৫৬০px।`,
  "floor-plan": `${FORMATS} up to 10MB, saved as high-quality WebP, longest side up to 3200px. / সর্বোচ্চ ১০MB; উচ্চ মানের WebP হিসেবে সংরক্ষিত হয়, দীর্ঘতম দিক সর্বোচ্চ ৩২০০px।`,
  review: `${FORMATS} up to 10MB, saved as WebP, longest side up to 1600px. / সর্বোচ্চ ১০MB; WebP হিসেবে সংরক্ষিত হয়, দীর্ঘতম দিক সর্বোচ্চ ১৬০০px।`,
} as const;

export const IMAGE_ERROR_MESSAGES = {
  invalid:
    "This file is not a readable JPG, PNG, WebP, GIF or AVIF image. / ফাইলটি পড়ার মতো JPG, PNG, WebP, GIF বা AVIF ছবি নয়।",
  "too-large": "Image must be 10MB or smaller. / ছবি ১০MB বা তার ছোট হতে হবে।",
  "too-many-pixels":
    "Image dimensions are too large (maximum 60 megapixels; 30 for AVIF and animations). / ছবির মাপ খুব বড় (সর্বোচ্চ ৬০ মেগাপিক্সেল; AVIF ও অ্যানিমেশনের জন্য ৩০)।",
  "too-many-frames":
    "Animation is too long (maximum 150 frames). / অ্যানিমেশনটি খুব বড় (সর্বোচ্চ ১৫০ ফ্রেম)।",
  busy: "Too many uploads at once. Please try again. / একসাথে অনেক আপলোড হচ্ছে। আবার চেষ্টা করুন।",
} as const;

/** Matches the limit in `server-pdf-check.ts`. */
export const MAX_BROCHURE_UPLOAD_BYTES = 20 * 1024 * 1024;

export const BROCHURE_UPLOAD_HELP =
  "PDF up to 20MB, stored unchanged. No password, scripts or attached files. / সর্বোচ্চ ২০MB PDF, অপরিবর্তিত সংরক্ষিত হয়। পাসওয়ার্ড, স্ক্রিপ্ট বা সংযুক্ত ফাইল থাকা চলবে না।";

export const BROCHURE_ERROR_MESSAGES = {
  invalid:
    "This file is not a readable PDF. Export it again and retry. / ফাইলটি পড়ার মতো PDF নয়। আবার এক্সপোর্ট করে চেষ্টা করুন।",
  "too-large": "Brochure must be 20MB or smaller. / ব্রোশিওর ২০MB বা তার ছোট হতে হবে।",
  encrypted:
    "Password-protected or restricted PDFs are not allowed. / পাসওয়ার্ড-সুরক্ষিত বা সীমাবদ্ধ PDF গ্রহণযোগ্য নয়।",
  "active-content":
    "This PDF contains scripts, attached files or forms, which are not allowed. / এই PDF-এ স্ক্রিপ্ট, সংযুক্ত ফাইল বা ফর্ম আছে, যা অনুমোদিত নয়।",
} as const;
