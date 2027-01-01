import { useQueryClient } from "@tanstack/react-query";

import { uploadBeforePhoto } from "../api/tasks.api";

import { usePhotoUpload } from "./use-photo-upload";
import { TASKS_KEY, useUpdateTask } from "./use-tasks";

import type { Task } from "../api/tasks.api";

export const useTaskStartSheet = (task: Task) => {
  const queryClient = useQueryClient();
  const updateMutation = useUpdateTask();

  const { photoUrl, isUploading, uploadProgress, handleUpload } = usePhotoUpload(
    async (file, onProgress) => {
      // The status changes only on "Start Work", so leaving the sheet any way leaves it as it was.
      const updated = await uploadBeforePhoto(task.id, file, onProgress);
      queryClient.invalidateQueries({ queryKey: [TASKS_KEY] });
      return updated.beforePhotoUrl ?? null;
    },
    task.beforePhotoUrl ?? null,
  );

  // Sent even if `task` already says In Progress: that copy may be older than the last change.
  const handleStart = async () => {
    await updateMutation.mutateAsync({ id: task.id, data: { status: "IN_PROGRESS" } });
  };

  return {
    photoUrl,
    isUploading,
    isStarting: updateMutation.isPending,
    uploadProgress,
    handlePhotoUpload: handleUpload,
    handleStart,
  };
};
