import { Router } from "express";
import {
  changeLeadStatusHandler,
  createLeadHandler,
  deleteLeadHandler,
  getLeadHandler,
  listLeadsHandler,
  updateLeadHandler,
} from "../controllers/leads.controller";

export const leadsRouter = Router();

leadsRouter.get("/", listLeadsHandler);
leadsRouter.post("/", createLeadHandler);
leadsRouter.get("/:id", getLeadHandler);
leadsRouter.put("/:id", updateLeadHandler);
leadsRouter.patch("/:id/status", changeLeadStatusHandler);
leadsRouter.delete("/:id", deleteLeadHandler);
