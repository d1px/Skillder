import { createHash } from 'node:crypto';
import { type CompletionCertificateDto } from '@skillder/shared';
import { logger } from '../config/logger.js';
import {
  CompletionCertificate,
  type CompletionCertificateDocument,
} from '../models/completion-certificate.model.js';
import { Match } from '../models/match.model.js';
import { type SessionDocument } from '../models/session.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { ApiError } from '../utils/api-error.js';

/** Stable, unguessable public id for the certificate URL. */
const serialFor = (sessionId: string, recipientId: string): string =>
  createHash('sha256')
    .update(`${sessionId}:${recipientId}:skillder-diploma`)
    .digest('hex')
    .slice(0, 16);

const toDto = (doc: CompletionCertificateDocument): CompletionCertificateDto => ({
  id: doc.serial,
  sessionId: doc.session.toString(),
  recipientName: doc.recipientName,
  mentorName: doc.mentorName,
  skill: doc.skill,
  completedAt: doc.createdAt.toISOString(),
});

/** Upsert one diploma; the (session, recipient) unique index keeps it idempotent. */
const mint = async (
  session: SessionDocument,
  recipient: UserDocument,
  mentor: UserDocument,
  skill: string,
): Promise<void> => {
  await CompletionCertificate.updateOne(
    { session: session._id, recipient: recipient._id },
    {
      $setOnInsert: {
        mentor: mentor._id,
        recipientName: recipient.name,
        mentorName: mentor.name,
        skill,
        serial: serialFor(session.id as string, recipient.id as string),
      },
    },
    { upsert: true },
  );
};

/**
 * Mint the two diplomas for a completed session — one per participant, for the
 * skill they learned. The proposer offered `offeredSkill` (so the other person
 * learned it) and wanted `wantedSkill` (so the proposer learned that). Never
 * throws: a certificate hiccup must not fail the session completion itself.
 */
export const issueForSession = async (session: SessionDocument): Promise<void> => {
  try {
    const match = await Match.findById(session.match);
    if (!match) return;

    const [userA, userB] = await Promise.all([
      User.findById(match.userA),
      User.findById(match.userB),
    ]);
    if (!userA || !userB) return;

    const proposer = session.proposedBy.toString() === userA.id ? userA : userB;
    const other = proposer === userA ? userB : userA;

    await Promise.all([
      mint(session, proposer, other, session.wantedSkill),
      mint(session, other, proposer, session.offeredSkill),
    ]);

    logger.info({ sessionId: session.id as string }, 'Completion certificates issued');
  } catch (err) {
    logger.warn(
      { err, sessionId: session.id as string },
      'Failed to issue completion certificates',
    );
  }
};

/** Every diploma this member has earned, newest first. */
export const listForUser = async (userId: string): Promise<CompletionCertificateDto[]> => {
  const docs = await CompletionCertificate.find({ recipient: userId }).sort({ createdAt: -1 });
  return docs.map(toDto);
};

/** One diploma, by its public serial — only the recipient may view it. */
export const getForUser = async (
  userId: string,
  serial: string,
): Promise<CompletionCertificateDto> => {
  const doc = await CompletionCertificate.findOne({ serial, recipient: userId });
  if (!doc) throw ApiError.notFound('Certificate not found');
  return toDto(doc);
};
