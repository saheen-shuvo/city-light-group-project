import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Application, type Request, type Response } from "express";
import config from "./config";
import { notFound } from "./middleware/notFound";
import { globalErrorHandler } from "./middleware/globalErrorHandler";
import { adminRoutes } from "./module/admin/admin.route";
import { AuthRoutes } from "./module/auth/auth.route";
import { PropertyRoutes } from "./module/property/property.route";
import { ReviewRoutes } from "./module/review/review.route";

const app: Application = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// APP_URL can hold a comma-separated list so both the production and preview
// frontends (plus localhost during development) are allowed.
const allowedOrigins = (config.app_url ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use("/api/auth", AuthRoutes);
app.use("/api/properties", PropertyRoutes);
app.use("/api/reviews", ReviewRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", async (req: Request, res: Response) => {
  res.send("city group project server is running");
});

app.use(notFound);
app.use(globalErrorHandler);
export default app;
