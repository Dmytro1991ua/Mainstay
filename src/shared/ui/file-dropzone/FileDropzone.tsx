import { type ReactNode } from "react";
import { ErrorCode, useDropzone, type Accept, type FileRejection } from "react-dropzone";

import { cn } from "@/shared/lib/utils";
import { toast } from "@/shared/ui/toast";
import { ACCEPTED_IMAGE_TYPES } from "@/shared/utils/image";

type FileDropzoneProps = {
  onFileUpload: (files: File[]) => void;
  accept?: Accept;
  disabled?: boolean;
  multiple?: boolean;
  children?: ReactNode;
  className?: string;
};

const reportRejectedFiles = ([rejection]: FileRejection[]) => {
  const isTooMany = rejection?.errors.some(({ code }) => code === ErrorCode.TooManyFiles);

  // With too many files the first one is still used; only the extra ones are rejected.
  toast.error(isTooMany ? "Only the first file was added" : "File not added", {
    description: isTooMany ? "Add one file at a time." : "That file type isn't supported.",
  });
};

export const FileDropzone = ({
  onFileUpload,
  accept = ACCEPTED_IMAGE_TYPES,
  disabled = false,
  multiple = false,
  children,
  className,
}: FileDropzoneProps) => {
  const { getRootProps, getInputProps } = useDropzone({
    onDrop: onFileUpload,
    onDropRejected: reportRejectedFiles,
    accept,
    disabled,
    multiple,
  });

  return (
    <div {...getRootProps()} className={cn("outline-none", className)}>
      <input {...getInputProps()} />
      {children}
    </div>
  );
};
