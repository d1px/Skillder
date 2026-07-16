import {
  type AdminReportsQuery,
  type CreateReportInput,
  type ResolveReportInput,
} from '@skillder/shared';
import { type Request, type Response } from 'express';
import * as reportService from '../services/report.service.js';
import { sendOk } from '../utils/respond.js';

export const create = async (req: Request, res: Response): Promise<void> => {
  await reportService.createReport(req.user!.id, req.body as CreateReportInput);
  sendOk(res, null, 'Report submitted — our moderators will take a look', 201);
};

export const list = async (req: Request, res: Response): Promise<void> => {
  const query = req.validatedQuery as AdminReportsQuery;
  sendOk(res, await reportService.listReports(query));
};

export const resolve = async (req: Request, res: Response): Promise<void> => {
  const { status } = req.body as ResolveReportInput;
  await reportService.resolveReport(req.params.id as string, req.user!.id, status);
  sendOk(res, null, status === 'resolved' ? 'Report resolved' : 'Report dismissed');
};
