import { Router } from "express";
import { getMetadataHandler } from "../controllers/metadata.controller";

export const metadataRouter = Router();

metadataRouter.get("/", getMetadataHandler);
