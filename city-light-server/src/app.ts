import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Application, type Request, type Response } from "express";
import config from "./config";
import { notFound } from "./middleware/notFound";
import { globalErrorHandler } from "./middleware/globalErrorHandler";
import { adminRoutes } from "./module/admin/admin.route";
import { AuthRoutes } from "./module/auth/auth.route";
import { PropertyRoutes } from "./module/property/property.route";

const app: Application = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: config.app_url,
    credentials: true,
  }),
);

app.use("/api/auth", AuthRoutes);
app.use("/api/properties", PropertyRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", async (req: Request, res: Response) => {
  res.send("city group project server is running");
});

app.use(notFound);
app.use(globalErrorHandler);
export default app;
