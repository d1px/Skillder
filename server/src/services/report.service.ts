import {
  type AdminReportPage,
  type AdminReportRow,
  type AdminReportsQuery,
  type CreateReportInput,
  type ReportStatus,
} from '@skillder/shared';
import { Types } from 'mongoose';
import { Listing } from '../models/listing.model.js';
import { Report, type ReportDocument } from '../models/report.model.js';
import { User } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';

const isDuplicateKeyError = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;

/**
 * File a report. The target must exist, you can't report yourself or your own
 * listing, and the unique index makes re-reporting the same thing a clean 409.
 * Reports never act automatically — they queue for an admin decision.
 */
export const createReport = async (reporterId: string, input: CreateReportInput): Promise<void> => {
  if (input.targetType === 'user') {
    if (input.targetId === reporterId) {
      throw ApiError.badRequest('You cannot report yourself');
    }
    const target = await User.findById(input.targetId);
    if (!target) throw ApiError.notFound('User not found');
  } else {
    const listing = await Listing.findById(input.targetId);
    if (!listing) throw ApiError.notFound('Listing not found');
    if (listing.user.toString() === reporterId) {
      throw ApiError.badRequest('You cannot report your own listing');
    }
  }

  try {
    await Report.create({
      reporter: new Types.ObjectId(reporterId),
      targetType: input.targetType,
      targetId: new Types.ObjectId(input.targetId),
      reason: input.reason,
      details: input.details ?? '',
    });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw ApiError.conflict('You already reported this');
    }
    throw err;
  }
};

/**
 * Resolve target labels for a page of reports in two batched lookups instead
 * of one query per row. A deleted target still shows as a readable label.
 */
const labelTargets = async (reports: ReportDocument[]): Promise<Map<string, string>> => {
  const userIds = reports.filter((r) => r.targetType === 'user').map((r) => r.targetId);
  const listingIds = reports.filter((r) => r.targetType === 'listing').map((r) => r.targetId);

  const [users, listings] = await Promise.all([
    userIds.length > 0 ? User.find({ _id: { $in: userIds } }).select('name') : [],
    listingIds.length > 0 ? Listing.find({ _id: { $in: listingIds } }).select('title') : [],
  ]);

  const labels = new Map<string, string>();
  for (const user of users) labels.set(`user:${user.id as string}`, user.name);
  for (const listing of listings) labels.set(`listing:${listing.id as string}`, listing.title);
  return labels;
};

/** The moderation queue: paginated, optionally filtered by status, newest first. */
export const listReports = async (query: AdminReportsQuery): Promise<AdminReportPage> => {
  const filter = query.status ? { status: query.status } : {};

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate<{ reporter: { _id: Types.ObjectId; name: string; email: string } }>(
        'reporter',
        'name email',
      ),
    Report.countDocuments(filter),
  ]);

  const labels = await labelTargets(reports as unknown as ReportDocument[]);

  const items: AdminReportRow[] = reports.map((report) => ({
    id: report.id as string,
    targetType: report.targetType,
    targetId: report.targetId.toString(),
    targetLabel: labels.get(`${report.targetType}:${report.targetId.toString()}`) ?? '[removed]',
    reason: report.reason,
    details: report.details,
    status: report.status,
    reporter: {
      id: report.reporter._id.toString(),
      name: report.reporter.name,
      email: report.reporter.email,
    },
    createdAt: report.createdAt.toISOString(),
  }));

  return {
    items,
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
};

/** Close a report (resolved or dismissed). Only open reports can be closed. */
export const resolveReport = async (
  reportId: string,
  adminId: string,
  status: Extract<ReportStatus, 'resolved' | 'dismissed'>,
): Promise<void> => {
  if (!Types.ObjectId.isValid(reportId)) throw ApiError.notFound('Report not found');
  const report = await Report.findById(reportId);
  if (!report) throw ApiError.notFound('Report not found');
  if (report.status !== 'open') {
    throw ApiError.badRequest('This report has already been handled');
  }

  report.status = status;
  report.resolvedBy = new Types.ObjectId(adminId);
  await report.save();
};

/** Open-queue size for the admin stats grid. */
export const countOpenReports = (): Promise<number> => Report.countDocuments({ status: 'open' });
