import { AssetDowntime } from "@/features/downtime";
import { AssetMeters } from "@/features/meters";
import { DetailLoadError } from "@/shared/ui/detail-load-error";
import { DetailShell } from "@/shared/ui/detail-shell";

import { getAssetDetailFields } from "../asset-detail.config";
import { useAssetDetail } from "../hooks/use-asset-detail";

import { AssetDeleteDialog } from "./AssetDeleteDialog";
import { AssetDetailActions } from "./AssetDetailActions";
import { AssetFormSheet } from "./AssetFormSheet";
import { AssetMaintenanceHistory } from "./AssetMaintenanceHistory";

const SKELETON_KEYS = ["Status", "Serial number", "Category", "Location", "Added", "Last updated"];

type AssetDetailPageProps = { assetId: string };

export const AssetDetailPage = ({ assetId }: AssetDetailPageProps) => {
  const {
    asset,
    isPending,
    isError,
    error,
    refetch,
    canManage,
    canDelete,
    openEdit,
    form,
    isSaving,
    handleSave,
    sheetMode,
    closeSheet,
    openDelete,
    deleteTarget,
    handleDelete,
    closeDelete,
    isDeleting,
  } = useAssetDetail(assetId);

  if (isPending) {
    return (
      <DetailShell backTo="/assets" title="" fields={[]} isPending skeletonKeys={SKELETON_KEYS} />
    );
  }

  if (isError || !asset) {
    return <DetailLoadError backTo="/assets" recordName="asset" error={error} onRetry={refetch} />;
  }

  return (
    <>
      <DetailShell
        backTo="/assets"
        title={asset.name}
        actions={
          <AssetDetailActions
            canManage={canManage}
            canDelete={canDelete}
            onEdit={() => openEdit(asset)}
            onDelete={() => openDelete(asset)}
          />
        }
        fields={getAssetDetailFields(asset)}
        skeletonKeys={SKELETON_KEYS}
      >
        <AssetMeters assetId={asset.id} canManage={canManage} />
        <AssetDowntime assetId={asset.id} assetStatus={asset.status} canManage={canManage} />
        <AssetMaintenanceHistory assetId={asset.id} />
      </DetailShell>

      <AssetFormSheet
        sheetMode={sheetMode}
        form={form}
        onSave={handleSave}
        onClose={closeSheet}
        isSaving={isSaving}
      />
      <AssetDeleteDialog
        target={deleteTarget}
        onConfirm={handleDelete}
        onClose={closeDelete}
        isDeleting={isDeleting}
      />
    </>
  );
};
