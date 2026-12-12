import { STATUS_BADGE_CONFIG } from "./config";

import type { UserTableRow } from "./config";

const EXPIRED_INVITE_LABEL = "Expired";

export const isExpiredInvite = (row: UserTableRow): boolean =>
  row.source === "invite" && row.isExpired === true;

export const getUserStatusLabel = (row: UserTableRow): string =>
  isExpiredInvite(row) ? EXPIRED_INVITE_LABEL : STATUS_BADGE_CONFIG[row.displayStatus].label;

export const hasAvailability = (row: UserTableRow): boolean =>
  row.source === "user" && row.role === "TECHNICIAN";
