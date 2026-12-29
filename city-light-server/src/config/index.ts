import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env") });

/** A whole number of days within range; anything else means the default. */
const days = (value: string | undefined, fallback: number, min: number, max: number) => {
  const parsed = value?.trim() ? Number(value) : Number.NaN;

  return Number.isInteger(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
};

export default {
  node_env: process.env.NODE_ENV,
  port: process.env.PORT,
  database_url: process.env.DATABASE_URL,
  app_url: process.env.APP_URL,
  google_client_id: process.env.GOOGLE_CLIENT_ID!,
  bcrypt_salt: process.env.BCRYPT_SALT,
  jwt_access_secret: process.env.JWT_ACCESS_SECRET!,
  jwt_refresh_secret: process.env.JWT_REFRESH_SECRET!,
  jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN!,
  jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN!,
  redis_user: process.env.REDIS_USER!,
  redis_password: process.env.REDIS_PASSWORD!,
  redis_host: process.env.REDIS_HOST!,
  redis_port: process.env.REDIS_PORT!,
  smtp_user: process.env.SMTP_USER!,
  smtp_password: process.env.SMTP_PASSWORD!,
  email_sender: process.env.EMAIL_SENDER!,
  cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  cloudinary_api_key: process.env.CLOUDINARY_API_KEY!,
  cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET!,
  cloudinary_folder: process.env.CLOUDINARY_FOLDER ?? "accesspath",

  // Public chat assistant (see src/module/chat)
  openrouter_api_key: process.env.OPENROUTER_API_KEY,
  openrouter_model: process.env.OPENROUTER_MODEL ?? "openrouter/free",
  openrouter_base_url: process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1",
  // Total time for one answer, retry included. The free router regularly takes
  // 4-6s and can spike on cold start. Keep this below the Next.js proxy timeout
  // (30s) and the browser timeout (35s, chat-service.ts), with room for the DB.
  // Capped so an old or mistyped override cannot outlast those timeouts.
  openrouter_timeout_ms: Math.min(Number(process.env.OPENROUTER_TIMEOUT_MS) || 25_000, 25_000),
  // Optional; defaults to a key derived from OPENROUTER_API_KEY.
  chat_history_secret: process.env.CHAT_HISTORY_SECRET,
  chat_rate_limit: Number(process.env.CHAT_RATE_LIMIT) || 10,
  chat_rate_window_ms: Number(process.env.CHAT_RATE_WINDOW_MS) || 60_000,
  // Visitors register before chatting. "false" is only for rolling out the
  // server ahead of a client that has the registration form.
  chat_require_session: process.env.CHAT_REQUIRE_SESSION !== "false",
  // Per address, which mobile networks and a proxy in front can make many people share.
  chat_register_rate_limit: Number(process.env.CHAT_REGISTER_RATE_LIMIT) || 20,
  // How long a browser stays signed in, and how long an inactive visitor's
  // details are kept (0 = until deleted by hand).
  chat_session_ttl_days: days(process.env.CHAT_SESSION_TTL_DAYS, 30, 1, 365),
  chat_visitor_retention_days: days(process.env.CHAT_VISITOR_RETENTION_DAYS, 365, 0, 3650),
  // Repeated questions are answered from memory for a few minutes.
  chat_cache_ttl_ms: Number(process.env.CHAT_CACHE_TTL_MS) || 300_000,
  chat_cache_max_entries: Number(process.env.CHAT_CACHE_MAX_ENTRIES) || 200,
  // Shown when the assistant has no answer. Public company line only.
  chat_fallback_phone: process.env.CHAT_FALLBACK_PHONE ?? "01778472676",
  // Shared with the web app (32+ characters), which reports site visits with it.
  visits_key: process.env.VISITS_KEY,
  land_inquiry_rate_limit: Number(process.env.LAND_INQUIRY_RATE_LIMIT) || 5,
  land_inquiry_rate_window_ms: Number(process.env.LAND_INQUIRY_RATE_WINDOW_MS) || 60_000,
  property_inquiry_rate_limit: Number(process.env.PROPERTY_INQUIRY_RATE_LIMIT) || 5,
  property_inquiry_rate_window_ms: Number(process.env.PROPERTY_INQUIRY_RATE_WINDOW_MS) || 60_000,
  app_name: process.env.APP_NAME ?? "City Light Properties",
};
