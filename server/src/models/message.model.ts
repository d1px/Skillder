import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

/**
 * One chat message inside a match's conversation. `match` is the room; the
 * two participants are derived from the Match document (a message never
 * carries its recipient — authz always re-checks match membership).
 */
export interface IMessage {
  match: Types.ObjectId;
  sender: Types.ObjectId;
  body: string;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type MessageDocument = HydratedDocument<IMessage>;

const messageSchema = new Schema<IMessage>(
  {
    match: { type: Schema.Types.ObjectId, ref: 'Match', required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// History pagination: newest-first within a conversation.
messageSchema.index({ match: 1, createdAt: -1 });
// Unread counting: "messages in this match I didn't send and haven't read".
messageSchema.index({ match: 1, sender: 1, readAt: 1 });

export const Message = model<IMessage>('Message', messageSchema);
