import { useAuthStore } from "@/shared/stores/auth-store";
import { DetailLoadError } from "@/shared/ui/detail-load-error";
import { DetailShell } from "@/shared/ui/detail-shell";

import { useWorkOrderRequestQuery } from "../hooks/use-work-order-requests";
import { useWorkOrderTriage } from "../hooks/use-work-order-triage";
import {
  getWorkOrderRequestDetailFields,
  getWorkOrderTerminalBanner,
} from "../work-order-request-detail.config";

import { WorkOrderApproveSheet } from "./WorkOrderApproveSheet";
import { WorkOrderRejectDialog } from "./WorkOrderRejectDialog";
import { WorkOrderRequestDetailActions } from "./WorkOrderRequestDetailActions";

const SKELETON_KEYS = ["Status", "Priority", "Category", "Requested by", "Asset", "Requested"];

type WorkOrderRequestDetailPageProps = { requestId: string };

export const WorkOrderRequestDetailPage = ({ requestId }: WorkOrderRequestDetailPageProps) => {
  const { data: request, isPending, isError, error, refetch } = useWorkOrderRequestQuery(requestId);

  const canManage =
    useAuthStore((s) => s.user)?.roles.some((r) => r === "ADMIN" || r === "MANAGER") ?? false;

  const {
    isApproveOpen,
    openApprove,
    closeApprove,
    approveForm,
    handleApprove,
    isApproving,
    isRejectOpen,
    openReject,
    closeReject,
    handleReject,
    isRejecting,
  } = useWorkOrderTriage(requestId);

  if (isPending) {
    return (
      <DetailShell
        backTo="/work-order-requests"
        title=""
        fields={[]}
        isPending
        skeletonKeys={SKELETON_KEYS}
      />
    );
  }

  if (isError || !request) {
    return (
      <DetailLoadError
        backTo="/work-order-requests"
        recordName="request"
        error={error}
        onRetry={refetch}
      />
    );
  }

  const canTriage = canManage && request.status === "PENDING";

  return (
    <>
      <DetailShell
        backTo="/work-order-requests"
        title={request.title}
        actions={
          canTriage ? (
            <WorkOrderRequestDetailActions onApprove={openApprove} onReject={openReject} />
          ) : undefined
        }
        banner={getWorkOrderTerminalBanner(request)}
        fields={getWorkOrderRequestDetailFields(request)}
        skeletonKeys={SKELETON_KEYS}
      />
      {canTriage && (
        <>
          <WorkOrderApproveSheet
            open={isApproveOpen}
            form={approveForm}
            onSave={handleApprove}
            onClose={closeApprove}
            isSaving={isApproving}
          />
          <WorkOrderRejectDialog
            open={isRejectOpen}
            title={request.title}
            onConfirm={handleReject}
            onClose={closeReject}
            isRejecting={isRejecting}
          />
        </>
      )}
    </>
  );
};
