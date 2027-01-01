import { selectUserRoles, useAuthStore } from "@/shared/stores/auth-store";

export const useSupplierPermissions = () => {
  const roles = useAuthStore(selectUserRoles);

  return {
    canManage: roles.some((r) => r === "ADMIN" || r === "MANAGER"),
    canDelete: roles.includes("ADMIN"),
  };
};
