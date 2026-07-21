import {
  SESSION_TRANSITIONS,
  type ProposeSessionInput,
  type RespondSessionInput,
  type SessionDto,
  type SessionStatus,
} from '@skillder/shared';
import { Types } from 'mongoose';
import { Review } from '../models/review.model.js';
import { Session, type SessionDocument } from '../models/session.model.js';
import { User, type UserDocument } from '../models/user.model.js';
import { emitToUser } from '../socket/registry.js';
import { ApiError } from '../utils/api-error.js';
import { issueForSession } from './completion-certificate.service.js';
import { requireMatchMember } from './message.service.js';
import { notify } from './notification.service.js';

const ACTION_TARGET: Record<RespondSessionInput['action'], SessionStatus> = {
  accept: 'accepted',
  decline: 'declined',
  complete: 'completed',
  cancel: 'cancelled',
};

const toSessionDto = (
  session: SessionDocument,
  partner: UserDocument,
  reviewedByMe: boolean,
): SessionDto => ({
  id: session.id as string,
  matchId: session.match.toString(),
  proposedById: session.proposedBy.toString(),
  partner: { id: partner.id as string, name: partner.name, avatarUrl: partner.avatarUrl },
  offeredSkill: session.offeredSkill,
  wantedSkill: session.wantedSkill,
  scheduledAt: session.scheduledAt.toISOString(),
  format: session.format,
  status: session.status,
  note: session.note,
  createdAt: session.createdAt.toISOString(),
  reviewedByMe,
});

const loadPartner = async (partnerId: Types.ObjectId): Promise<UserDocument> => {
  const partner = await User.findById(partnerId);
  if (!partner) throw ApiError.internal();
  return partner;
};

export const proposeSession = async (
  matchId: string,
  userId: string,
  input: ProposeSessionInput,
): Promise<SessionDto> => {
  const { partnerId } = await requireMatchMember(matchId, userId);

  const session = await Session.create({
    match: new Types.ObjectId(matchId),
    proposedBy: new Types.ObjectId(userId),
    offeredSkill: input.offeredSkill,
    wantedSkill: input.wantedSkill,
    scheduledAt: new Date(input.scheduledAt),
    format: input.format,
    note: input.note,
  });

  const partner = await loadPartner(partnerId);
  const dto = toSessionDto(session, partner, false);
  emitToUser(partnerId.toString(), 'session:update', dto);

  const me = await User.findById(userId);
  await notify(partnerId, {
    type: 'session',
    title: 'New session proposal',
    body: `${me?.name ?? 'Your match'} proposed ${input.offeredSkill} ↔ ${input.wantedSkill}`,
    link: `/messages/${matchId}`,
  });

  return dto;
};

export const respondToSession = async (
  sessionId: string,
  userId: string,
  input: RespondSessionInput,
): Promise<SessionDto> => {
  if (!Types.ObjectId.isValid(sessionId)) throw ApiError.notFound('Session not found');
  const session = await Session.findById(sessionId);
  if (!session) throw ApiError.notFound('Session not found');

  const { partnerId } = await requireMatchMember(session.match.toString(), userId);

  const target = ACTION_TARGET[input.action];
  if (!SESSION_TRANSITIONS[session.status].includes(target)) {
    throw ApiError.badRequest(`Cannot ${input.action} a ${session.status} session`);
  }

  const iAmProposer = session.proposedBy.toString() === userId;
  // Only the OTHER party accepts or declines a proposal, you can't rubber-stamp your own.
  if ((input.action === 'accept' || input.action === 'decline') && iAmProposer) {
    throw ApiError.forbidden('Only the other person can respond to your proposal');
  }

  session.status = target;
  await session.save();

  // A completed session mints a diploma for each participant.
  if (target === 'completed') {
    await issueForSession(session);
  }

  const partner = await loadPartner(partnerId);
  const dto = toSessionDto(session, partner, false);
  emitToUser(partnerId.toString(), 'session:update', dto);

  const me = await User.findById(userId);
  await notify(partnerId, {
    type: 'session',
    title: `Session ${target}`,
    body: `${me?.name ?? 'Your match'} ${target} the ${session.offeredSkill} ↔ ${session.wantedSkill} session`,
    link: `/messages/${session.match.toString()}`,
  });

  return dto;
};

/** Sessions for a match, newest first, each flagged with whether the caller has reviewed it. */
export const listSessions = async (matchId: string, userId: string): Promise<SessionDto[]> => {
  const { partnerId } = await requireMatchMember(matchId, userId);
  const partner = await loadPartner(partnerId);

  const sessions = await Session.find({ match: new Types.ObjectId(matchId) }).sort({
    createdAt: -1,
  });

  const reviewedSessionIds = new Set(
    (
      await Review.find({
        reviewer: new Types.ObjectId(userId),
        session: { $in: sessions.map((s) => s._id) },
      }).select('session')
    ).map((r) => r.session.toString()),
  );

  return sessions.map((session) =>
    toSessionDto(session, partner, reviewedSessionIds.has(session.id as string)),
  );
};
