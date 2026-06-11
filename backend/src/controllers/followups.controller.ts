import type { Request, Response } from "express";
import { processDueFollowUps } from "../services/followup.service.js";

export async function processFollowUpsController(_req: Request, res: Response) {
  const result = await processDueFollowUps();
  res.json(result);
}

