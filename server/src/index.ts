import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { config } from "./config.js";
import { authRouter } from "./routes/authRoutes.js";
import { guestbookRouter } from "./routes/guestbookRoutes.js";
import { mediaRouter } from "./routes/mediaRoutes.js";
import { cmsRouter } from "./routes/cmsRoutes.js";
import { gscRouter } from "./routes/gscRoutes.js";

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: config.frontendOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "ixh-cms-server" });
});

app.use("/api/auth", authRouter);
app.use("/api/guestbook", guestbookRouter);
app.use("/api/admin/media", mediaRouter);
app.use("/api/admin", cmsRouter);
app.use("/api/admin/gsc", gscRouter);

app.listen(config.port, () => {
  console.log(`IX-H CMS Server listening on port ${config.port}`);
});
