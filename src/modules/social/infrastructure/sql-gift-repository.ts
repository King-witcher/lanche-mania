import type { Db } from "@/shared/db";
import type { GiftRecord, GiftRepository, GiverRecord, NewGift, OpenedGiftRecord } from "../application/ports";
import type { SentGift } from "../domain/gift";

export class SqlGiftRepository implements GiftRepository {
  constructor(private readonly db: Db) {}

  async insert({ id, senderId, recipientId, furnitureKey, note, sentAt }: NewGift): Promise<void> {
    await this.db`
      insert into social.gifts (id, sender_id, recipient_id, furniture_key, note, sent_at)
      values (${id}, ${senderId}, ${recipientId}, ${furnitureKey}, ${note}, ${sentAt})
    `;
  }

  async wasSent(id: string, senderId: string): Promise<boolean> {
    const rows = await this.db`select 1 from social.gifts where id = ${id} and sender_id = ${senderId}`;
    return rows.length > 0;
  }

  async listSent(senderId: string, since: Date): Promise<SentGift[]> {
    const rows = await this.db<{ recipientId: string; sentAt: Date; isOpened: boolean }[]>`
      select recipient_id, sent_at, opened_at is not null as is_opened from social.gifts
       where sender_id = ${senderId} and (sent_at > ${since} or opened_at is null)
    `;
    return rows.map(({ recipientId, sentAt, isOpened }) => ({ recipientId, sentAt: sentAt.getTime(), isOpened }));
  }

  async listByRecipient(recipientId: string, limit: number): Promise<GiftRecord[]> {
    return this.db<GiftRecord[]>`
      select id, sender_id, signature, furniture_key, piece_name, note, sent_at, opened_at from social.gifts
       where recipient_id = ${recipientId}
       order by opened_at desc nulls first, sent_at desc
       limit ${limit}
    `;
  }

  async listGivers(recipientId: string): Promise<GiverRecord[]> {
    const rows = await this.db<GiverRecord[]>`
      select furniture_key, sender_id, signature, piece_name from social.gifts
       where recipient_id = ${recipientId} and opened_at is not null
       group by furniture_key, sender_id, signature, piece_name
       order by min(opened_at)
    `;
    return rows.map(({ furnitureKey, senderId, signature, pieceName }) => ({ furnitureKey, senderId, signature, pieceName }));
  }

  async open(id: string, recipientId: string, now: Date): Promise<string | null> {
    const [gift] = await this.db<{ furnitureKey: string }[]>`
      update social.gifts set opened_at = ${now}
       where id = ${id} and recipient_id = ${recipientId} and opened_at is null
      returning furniture_key
    `;
    return gift?.furnitureKey ?? null;
  }

  async takeOpened(senderId: string, now: Date): Promise<OpenedGiftRecord[]> {
    const rows = await this.db<OpenedGiftRecord[]>`
      update social.gifts set sender_told_at = ${now}
       where sender_id = ${senderId} and opened_at is not null and sender_told_at is null
      returning recipient_id, furniture_key
    `;
    return rows.map(({ recipientId, furnitureKey }) => ({ recipientId, furnitureKey }));
  }
}
