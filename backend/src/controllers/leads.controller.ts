import type { RequestHandler } from "express";
import {
  changeStatusSchema,
  createLeadSchema,
  listLeadsQuerySchema,
  updateLeadSchema,
} from "../validators/lead.validators";
import {
  changeLeadStatus,
  createLead,
  deleteLead,
  getLeadById,
  listLeads,
  updateLead,
} from "../services/leads.service";

export const listLeadsHandler: RequestHandler = async (req, res, next) => {
  try {
    const query = listLeadsQuerySchema.parse(req.query);
    const result = await listLeads(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getLeadHandler: RequestHandler = async (req, res, next) => {
  try {
    const lead = await getLeadById(req.params.id);
    res.json({ data: lead });
  } catch (error) {
    next(error);
  }
};

export const createLeadHandler: RequestHandler = async (req, res, next) => {
  try {
    const input = createLeadSchema.parse(req.body);
    const lead = await createLead(input);
    res.status(201).json({ data: lead });
  } catch (error) {
    next(error);
  }
};

export const updateLeadHandler: RequestHandler = async (req, res, next) => {
  try {
    const input = updateLeadSchema.parse(req.body);
    const lead = await updateLead(req.params.id, input);
    res.json({ data: lead });
  } catch (error) {
    next(error);
  }
};

export const changeLeadStatusHandler: RequestHandler = async (req, res, next) => {
  try {
    const input = changeStatusSchema.parse(req.body);
    const lead = await changeLeadStatus(req.params.id, input);
    res.json({ data: lead });
  } catch (error) {
    next(error);
  }
};

export const deleteLeadHandler: RequestHandler = async (req, res, next) => {
  try {
    await deleteLead(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
