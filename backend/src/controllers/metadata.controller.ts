import type { RequestHandler } from "express";
import { getMetadata } from "../services/metadata.service";

export const getMetadataHandler: RequestHandler = async (_req, res, next) => {
  try {
    const metadata = await getMetadata();
    res.json({ data: metadata });
  } catch (error) {
    next(error);
  }
};
