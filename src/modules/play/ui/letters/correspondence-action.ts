"use server";
/** Server action of the sheets of paper, at home and on a visit: session → validation → clock once. */
import { requireUser } from "@/modules/identity";
import { systemNow } from "@/shared/kernel";
import { type CorrespondenceResult, readCorrespondence } from "../../application/read-correspondence";
import { id, invalidInput } from "../action-input";

export async function getCorrespondence(neighborId: string): Promise<CorrespondenceResult> {
  const user = await requireUser(); // redirects to /login without a session
  const parsed = id.safeParse(neighborId);
  if (!parsed.success) return invalidInput();
  return readCorrespondence(user.id, parsed.data, systemNow());
}
