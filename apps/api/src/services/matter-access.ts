export type MatterPermission = "matter:read" | "matter:manage";
type Grant = { status: string; permissions: string[]; expiresAt?: Date | null } | null | undefined;
type Wall = { status: string } | null | undefined;
export function decideMatterAccess(input: { grant: Grant; wall: Wall; permission: MatterPermission; now?: Date }): { allowed: boolean; reason: string } {
  const now = input.now ?? new Date();
  if (input.wall?.status === "active") return { allowed: false, reason: "ethical_wall" };
  if (!input.grant || input.grant.status !== "active") return { allowed: false, reason: "no_active_grant" };
  if (input.grant.expiresAt && input.grant.expiresAt.getTime() <= now.getTime()) return { allowed: false, reason: "grant_expired" };
  if (!input.grant.permissions.includes(input.permission)) return { allowed: false, reason: "permission_not_granted" };
  return { allowed: true, reason: "active_grant" };
}
