import { DetailLoadError } from "@/shared/ui/detail-load-error";
import { DetailShell } from "@/shared/ui/detail-shell";

import { getUserDetailFields } from "../config";
import { useHourlyRateForm } from "../hooks/use-hourly-rate-form";
import { useUserDetail } from "../hooks/use-user-detail";

import { HourlyRateDialog } from "./HourlyRateDialog";
import { UserDeleteDialog } from "./UserDeleteDialog";
import { UserDetailActions } from "./UserDetailActions";
import { UserStatusDialog } from "./UserStatusDialog";

const SKELETON_KEYS = ["Status", "Role", "Username", "Email", "Joined", "Last updated"];

type UserDetailPageProps = { userId: string };

export const UserDetailPage = ({ userId }: UserDetailPageProps) => {
  const {
    user,
    isPending,
    isError,
    error,
    refetch,
    canManageUser,
    canSetHourlyRate,
    deleteTarget,
    openDelete,
    closeDelete,
    handleDelete,
    isDeleting,
    statusTarget,
    openDeactivate,
    closeStatus,
    confirmDeactivate,
    handleActivate,
    isUpdatingStatus,
  } = useUserDetail(userId);

  const hourlyRate = useHourlyRateForm();

  if (isPending) {
    return (
      <DetailShell backTo="/users" title="" fields={[]} isPending skeletonKeys={SKELETON_KEYS} />
    );
  }

  if (isError || !user) {
    return <DetailLoadError backTo="/users" recordName="user" error={error} onRetry={refetch} />;
  }

  return (
    <>
      <DetailShell
        backTo="/users"
        title={user.userName}
        actions={
          <UserDetailActions
            canManageUser={canManageUser}
            canSetHourlyRate={canSetHourlyRate}
            isActive={user.status === "ACTIVE"}
            onSetHourlyRate={() => hourlyRate.open(user)}
            onDeactivate={openDeactivate}
            onActivate={handleActivate}
            onDelete={openDelete}
          />
        }
        fields={getUserDetailFields(user)}
        skeletonKeys={SKELETON_KEYS}
      />

      <HourlyRateDialog
        target={hourlyRate.target}
        form={hourlyRate.form}
        onSave={hourlyRate.save}
        onClose={hourlyRate.close}
        isSaving={hourlyRate.isSaving}
      />
      <UserStatusDialog
        target={statusTarget}
        onConfirm={confirmDeactivate}
        onClose={closeStatus}
        isUpdating={isUpdatingStatus}
      />
      <UserDeleteDialog
        target={deleteTarget}
        onConfirm={handleDelete}
        onClose={closeDelete}
        isDeleting={isDeleting}
      />
    </>
  );
};
