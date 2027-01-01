import { CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { FormSheet } from "@/shared/ui/sheet";
import { usePendingConfirm } from "@/shared/ui/use-pending-confirm";

import { useTaskCompleteSheet } from "../hooks/use-task-complete-sheet";

import { TaskCompleteAfterPhoto } from "./TaskCompleteAfterPhoto";
import { TaskCompleteChecklist } from "./TaskCompleteChecklist";
import { TaskCompleteParts } from "./TaskCompleteParts";

import type { Task } from "../api/tasks.api";

type TaskCompleteSheetProps = {
  task: Task | null;
  onClose: () => void;
};

const TaskCompleteSheetInner = ({ task, onClose }: { task: Task; onClose: () => void }) => {
  const {
    afterPhotoUrl,
    isUploadingPhoto,
    checkedItems,
    parts,
    pickerItemId,
    setPickerItemId,
    pickerQty,
    setPickerQty,
    checklistItems,
    allChecked,
    isTemplateLoading,
    canComplete,
    partOptions,
    loadedPartCount,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isLoadingError,
    isFetchNextPageError,
    handlePhotoUpload,
    toggleItem,
    handleAddPart,
    removePart,
    handleComplete,
    isCompleting,
  } = useTaskCompleteSheet(task, onClose);

  const { isConfirming, confirm } = usePendingConfirm(handleComplete);
  const isBusy = isCompleting || isConfirming;

  return (
    <FormSheet
      open
      onClose={onClose}
      title="Complete Task"
      footer={
        <>
          <div className="flex-1" />
          <Button variant="outline" onClick={onClose} disabled={isBusy}>
            Cancel
          </Button>
          <Button onClick={() => confirm()} disabled={!canComplete || isBusy}>
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="size-3.5" />
            )}
            {isBusy ? "Completing…" : "Mark as Completed"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <section>
          <h3 className="mb-2 text-sm font-medium text-text">
            After photo <span className="text-red">*</span>
          </h3>
          <TaskCompleteAfterPhoto
            photoUrl={afterPhotoUrl}
            isUploading={isUploadingPhoto}
            onUpload={handlePhotoUpload}
          />
        </section>

        {task.category && (
          <section>
            <h3 className="mb-2 text-sm font-medium text-text">Checklist</h3>
            <TaskCompleteChecklist
              items={checklistItems}
              checkedItems={checkedItems}
              allChecked={allChecked}
              isLoading={isTemplateLoading}
              onToggle={toggleItem}
            />
          </section>
        )}

        <section>
          <h3 className="mb-2 text-sm font-medium text-text">Parts used</h3>
          <TaskCompleteParts
            parts={parts}
            partOptions={partOptions}
            loadedPartCount={loadedPartCount}
            fetchNextPage={fetchNextPage}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isLoading={isLoading}
            isLoadingError={isLoadingError}
            isFetchNextPageError={isFetchNextPageError}
            pickerItemId={pickerItemId}
            pickerQty={pickerQty}
            onPickerItemChange={setPickerItemId}
            onPickerQtyChange={setPickerQty}
            onAddPart={handleAddPart}
            onRemovePart={removePart}
          />
        </section>
      </div>
    </FormSheet>
  );
};

export const TaskCompleteSheet = ({ task, onClose }: TaskCompleteSheetProps) => {
  if (!task) return null;
  return <TaskCompleteSheetInner key={task.id} task={task} onClose={onClose} />;
};
