import "dotenv/config";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { healthRouter } from "./routes/health.routes";
import { leadsRouter } from "./routes/leads.routes";
import { metadataRouter } from "./routes/metadata.routes";

export const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? "http://localhost:3000",
  }),
);
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/health", healthRouter);
app.use("/api/metadata", metadataRouter);
app.use("/api/leads", leadsRouter);

app.use(notFound);
app.use(errorHandler);
