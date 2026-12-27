import type { Db } from "@/shared/db";
import type { NewSpokenLine, SpeechRepository, SpokenLineRecord } from "../application/ports";
import { placeColumns } from "./cafe-place";

export class SqlSpeechRepository implements SpeechRepository {
  constructor(private readonly db: Db) {}

  async say({ id, speakerId, hostId, text, saidAt }: NewSpokenLine, seenSince: Date): Promise<boolean> {
    const cafe = placeColumns(hostId);
    // Nobody has to come back to hear it: the owner said it, or there is no owner.
    const isHeard = speakerId === hostId || cafe.residentKey !== null;
    const speaker = await this.db`
      with speaker as (
        update social.visits set seen_at = ${saidAt}, is_away = false
         where visitor_id = ${speakerId} and place = ${hostId} and seen_at > ${seenSince}
        returning visitor_id
      ), line as (
        insert into social.spoken_lines (id, host_id, resident_key, speaker_id, body, said_at, heard_at)
        select ${id}::uuid, ${cafe.hostId}::uuid, ${cafe.residentKey}, visitor_id, ${text}, ${saidAt}::timestamptz, ${isHeard ? saidAt : null}::timestamptz
          from speaker
        on conflict (id) do nothing
      )
      select visitor_id from speaker
    `;
    return speaker.length > 0;
  }

  async listRecent(hostId: string, since: Date): Promise<SpokenLineRecord[]> {
    return this.db<SpokenLineRecord[]>`
      select id, speaker_id, body as text, said_at from social.spoken_lines
       where place = ${hostId} and said_at > ${since}
       order by said_at, id
    `;
  }

  async listForHost(hostId: string, since: Date): Promise<SpokenLineRecord[]> {
    return this.db<SpokenLineRecord[]>`
      select id, speaker_id, body as text, said_at from social.spoken_lines
       where place = ${hostId} and (heard_at is null or said_at > ${since})
       order by said_at, id
    `;
  }

  async markHeard(hostId: string, ids: readonly string[], now: Date): Promise<void> {
    await this.db`
      update social.spoken_lines set heard_at = ${now}
       where place = ${hostId} and id in ${this.db([...ids])} and heard_at is null
    `;
  }

  async forgetOld(hostId: string, before: Date, seenSince: Date): Promise<void> {
    await this.db`
      delete from social.spoken_lines l
       where l.place = ${hostId} and l.said_at <= ${before}
         and (l.heard_at is not null
              or not exists (select from social.visits v
                              where v.visitor_id = l.speaker_id and v.place = l.place and v.seen_at > ${seenSince}))
    `;
  }

  async keepLastUnheard(hostId: string, speakerId: string, count: number, before: Date): Promise<void> {
    await this.db`
      delete from social.spoken_lines
       where said_at <= ${before}
         and id in (select id from social.spoken_lines
                     where place = ${hostId} and speaker_id = ${speakerId} and heard_at is null
                     order by said_at desc, id desc
                    offset ${count})
    `;
  }
}
