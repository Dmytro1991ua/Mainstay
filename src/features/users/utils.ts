import { formatUserName } from "@/shared/utils";

import { STATUS_BADGE_CONFIG } from "./config";

import type { UserTableRow } from "./config";

const EXPIRED_INVITE_LABEL = "Expired";
const PENDING_INVITE_LABEL = "Pending invite";

export const getUserDisplayName = (userName: string | null): string =>
  userName ? formatUserName(userName) : PENDING_INVITE_LABEL;

export const isExpiredInvite = (row: UserTableRow): boolean =>
  row.source === "invite" && row.isExpired === true;

export const getUserStatusLabel = (row: UserTableRow): string =>
  isExpiredInvite(row) ? EXPIRED_INVITE_LABEL : STATUS_BADGE_CONFIG[row.displayStatus].label;

export const hasAvailability = (row: UserTableRow): boolean =>
  row.source === "user" && row.role === "TECHNICIAN" && row.displayStatus === "ACTIVE";
