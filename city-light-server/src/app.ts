import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Application, type Request, type Response } from "express";
import config from "./config";
import { csrfGuard } from "./middleware/csrfGuard";
import { globalErrorHandler } from "./middleware/globalErrorHandler";
import { notFound } from "./middleware/notFound";
import { adminRoutes } from "./module/admin/admin.route";
import { createAdminVisitRouter, createVisitRouter } from "./module/analytics/visit.route";
import { AssistantRoutes } from "./module/assistant/assistant.route";
import { AuthRoutes } from "./module/auth/auth.route";
import { AdminChatRoutes } from "./module/chat/chat.admin.route";
import { ChatRoutes } from "./module/chat/chat.route";
import {
  AdminConstructionStatusRoutes,
  ConstructionStatusRoutes,
} from "./module/construction-status/construction-status.route";
import {
  AdminLandInquiryRoutes,
  LandInquiryRoutes,
} from "./module/land-inquiry/land-inquiry.route";
import { AdminLeadRoutes } from "./module/lead/lead.route";
import { AdminKnowledgeRoutes } from "./module/knowledge/knowledge.route";
import { PropertyRoutes } from "./module/property/property.route";
import {
  AdminPropertyInquiryRoutes,
  PropertyInquiryRoutes,
} from "./module/property-inquiry/property-inquiry.route";
import { ReviewRoutes } from "./module/review/review.route";

const app: Application = express();

// Behind a host proxy (Vercel, nginx) the client address arrives in
// X-Forwarded-For. Without this, req.ip is the proxy address and the per-IP
// chat rate limit would be shared by every visitor.
app.set("trust proxy", 1);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// APP_URL can hold a comma-separated list so both the production and preview
// frontends (plus localhost during development) are allowed.
const allowedOrigins = (config.app_url ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Only the frontend origins listed in APP_URL may call this API from a
// browser (including the public /api/chat endpoint). Requests without an
// Origin header (server-to-server, curl) are not affected by CORS.
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  }),
);

// Cookie-authenticated routes refuse writes started by other sites.
app.use(["/api/admin", "/api/auth"], csrfGuard(allowedOrigins));

app.use("/api/auth", AuthRoutes);
app.use("/api/properties", PropertyRoutes);
app.use("/api/reviews", ReviewRoutes);
app.use("/api/construction-status", ConstructionStatusRoutes);
app.use("/api/land-inquiries", LandInquiryRoutes);
app.use("/api/property-inquiries", PropertyInquiryRoutes);
app.use("/api/admin/construction-status", AdminConstructionStatusRoutes);
app.use("/api/admin/land-inquiries", AdminLandInquiryRoutes);
app.use("/api/admin/property-inquiries", AdminPropertyInquiryRoutes);
app.use("/api/admin/chat/knowledge", AdminKnowledgeRoutes);
app.use("/api/admin/chat", AdminChatRoutes);
app.use("/api/admin/leads", AdminLeadRoutes);
app.use("/api/admin/visits", createAdminVisitRouter());
app.use("/api/admin", adminRoutes);
app.use("/api/assistant", AssistantRoutes);
app.use("/api/chat", ChatRoutes);
app.use("/api/visits", createVisitRouter());

app.get("/", async (req: Request, res: Response) => {
  res.send("city group project server is running");
});

app.use(notFound);
app.use(globalErrorHandler);
export default app;
