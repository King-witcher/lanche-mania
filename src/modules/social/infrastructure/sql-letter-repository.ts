import type { Db } from "@/shared/db";
import type { CorrespondenceLetterRecord, LetterRecord, LetterRepository, NewLetter } from "../application/ports";

export class SqlLetterRepository implements LetterRepository {
  constructor(private readonly db: Db) {}

  async insert({ id, senderId, recipientId, body, sentAt }: NewLetter): Promise<void> {
    await this.db`
      insert into social.letters (id, sender_id, recipient_id, body, sent_at)
      values (${id}, ${senderId}, ${recipientId}, ${body}, ${sentAt})
    `;
  }

  async wasSent(id: string, senderId: string): Promise<boolean> {
    const rows = await this.db`select 1 from social.letters where id = ${id} and sender_id = ${senderId}`;
    return rows.length > 0;
  }

  async countSentSince(senderId: string, since: Date): Promise<number> {
    const [{ sent }] = await this.db<{ sent: number }[]>`
      select count(*)::int as sent from social.letters
       where sender_id = ${senderId} and sent_at > ${since}
    `;
    return sent;
  }

  async countUnread(senderId: string, recipientId: string): Promise<number> {
    const [{ unread }] = await this.db<{ unread: number }[]>`
      select count(*)::int as unread from social.letters
       where sender_id = ${senderId} and recipient_id = ${recipientId} and read_at is null
    `;
    return unread;
  }

  async listByRecipient(recipientId: string, limit: number): Promise<LetterRecord[]> {
    return this.db<LetterRecord[]>`
      select id, sender_id, body, sent_at, read_at from social.letters
       where recipient_id = ${recipientId}
       order by (read_at is null) desc, sent_at desc
       limit ${limit}
    `;
  }

  async listBetween(playerId: string, neighborId: string, limit: number): Promise<CorrespondenceLetterRecord[]> {
    return this.db<CorrespondenceLetterRecord[]>`
      select id, sender_id, body, sent_at from social.letters
       where (sender_id = ${playerId} and recipient_id = ${neighborId})
          or (sender_id = ${neighborId} and recipient_id = ${playerId} and read_at is not null)
       order by sent_at desc
       limit ${limit}
    `;
  }

  async markRead(id: string, recipientId: string, now: Date): Promise<void> {
    await this.db`
      update social.letters set read_at = ${now}
       where id = ${id} and recipient_id = ${recipientId} and read_at is null
    `;
  }
}
