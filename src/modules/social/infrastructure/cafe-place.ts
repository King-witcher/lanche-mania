import { findResident } from "@/modules/catalog";

/** How a café is written: the id of its owner or, at a resident's, the key of the catalog. Both read back as `place`. */
export const placeColumns = (hostId: string): { hostId: string | null; residentKey: string | null } =>
  findResident(hostId) ? { hostId: null, residentKey: hostId } : { hostId, residentKey: null };
