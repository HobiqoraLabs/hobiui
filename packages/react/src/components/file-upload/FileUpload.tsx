import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type InputHTMLAttributes,
} from "react";
import { Button } from "../button/Button";
import { useHobiLocale } from "../provider/HobiProvider";
import "../form-controls.css";

export interface FileUploadRejection {
  file: File;
  reason: "type" | "size";
}

export interface FileUploadProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  buttonLabel?: string;
  emptyLabel?: string;
  invalid?: boolean;
  /** Optional maximum size per file in bytes. */
  maxSizeBytes?: number;
  onFilesChange?: (files: File[]) => void;
  onRejectedFiles?: (rejected: FileUploadRejection[]) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const mimeType = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith(".")) return fileName.endsWith(token);
    if (token.endsWith("/*")) return mimeType.startsWith(token.slice(0, -1));
    return mimeType === token;
  });
}

/** Accessible architectural file upload dropzone with tabular file-size telemetry, validation, and keyboard removal. */
export function FileUpload({
  id,
  buttonLabel,
  emptyLabel,
  invalid,
  accept,
  maxSizeBytes,
  multiple = false,
  disabled = false,
  className = "",
  onFilesChange,
  onRejectedFiles,
  ...props
}: FileUploadProps) {
  const { messages } = useHobiLocale();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${generatedId}-upload-error`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [rejectionReason, setRejectionReason] = useState<"type" | "size" | null>(null);

  const commitFiles = (incoming: File[]) => {
    const accepted: File[] = [];
    const rejected: FileUploadRejection[] = [];

    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        rejected.push({ file, reason: "type" });
      } else if (typeof maxSizeBytes === "number" && file.size > maxSizeBytes) {
        rejected.push({ file, reason: "size" });
      } else {
        accepted.push(file);
      }
    }

    if (rejected.length > 0) {
      setRejectionReason(rejected[0].reason);
      onRejectedFiles?.(rejected);
    } else {
      setRejectionReason(null);
    }

    if (accepted.length > 0) {
      const nextFiles = multiple ? [...files, ...accepted] : accepted.slice(0, 1);
      setFiles(nextFiles);
      onFilesChange?.(nextFiles);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.currentTarget.files ?? []);
    if (selected.length === 0) return;
    commitFiles(selected);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.preventDefault();
    setDragging(false);
    const dropped = Array.from(event.dataTransfer.files ?? []);
    if (dropped.length > 0) {
      commitFiles(dropped);
    }
  };

  const removeFile = (indexToRemove: number) => {
    const nextFiles = files.filter((_, index) => index !== indexToRemove);
    setFiles(nextFiles);
    setRejectionReason(null);
    if (nextFiles.length === 0 && inputRef.current) {
      inputRef.current.value = "";
    }
    onFilesChange?.(nextFiles);
  };

  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  const hasValidationError = Boolean(invalid || rejectionReason);
  const rejectionText =
    rejectionReason === "type"
      ? messages.fileUpload.invalidFileType
      : rejectionReason === "size"
        ? `${messages.fileUpload.fileTooLarge} (${formatFileSize(maxSizeBytes ?? 0)})`
        : null;
  const describedBy = [props["aria-describedby"], rejectionText ? errorId : undefined].filter(Boolean).join(" ") || undefined;

  return (
    <div
      className={`hobiui-file-upload ${className}`.trim()}
      data-invalid={hasValidationError ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      data-dragging={dragging ? "true" : undefined}
    >
      <div
        className="hobiui-file-upload__dropzone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          {...props}
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={hasValidationError ? true : props["aria-invalid"]}
          aria-describedby={describedBy}
          className="hobiui-file-upload__input"
          onChange={handleChange}
        />
        <Button
          variant="tactile"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel ?? messages.fileUpload.chooseFiles}
        </Button>
        <span className="hobiui-file-upload__meta">
          {files.length === 0
            ? (emptyLabel ?? messages.fileUpload.noFileSelected)
            : `${files.length} · ${formatFileSize(totalBytes)}`}
        </span>
      </div>

      {rejectionText && (
        <p id={errorId} className="hobiui-file-upload__error" role="alert">
          <span className="hobiui-field__error-tag" aria-hidden="true">
            [ERR]
          </span>
          <span>{rejectionText}</span>
        </p>
      )}

      {files.length > 0 && (
        <ul className="hobiui-file-upload__list">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className="hobiui-file-upload__item">
              <div className="hobiui-file-upload__file-info">
                <span>{file.name}</span>
                <span className="hobiui-file-upload__file-size">{formatFileSize(file.size)}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled}
                aria-label={`${messages.fileUpload.removeFile} ${file.name}`}
                onClick={() => removeFile(index)}
              >
                {messages.fileUpload.removeFile}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
