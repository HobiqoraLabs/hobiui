import { useId, useRef, useState, type ChangeEvent, type InputHTMLAttributes } from "react";
import { Button } from "../button/Button";
import { useHobiLocale } from "../provider/HobiProvider";
import "../form-controls.css";

export interface FileUploadProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  buttonLabel?: string;
  emptyLabel?: string;
  invalid?: boolean;
  onFilesChange?: (files: File[]) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Accessible file upload control with file list and removal actions. */
export function FileUpload({
  id,
  buttonLabel,
  emptyLabel,
  invalid,
  multiple = false,
  disabled = false,
  className = "",
  onFilesChange,
  ...props
}: FileUploadProps) {
  const { messages } = useHobiLocale();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.currentTarget.files ?? []);
    const nextFiles = multiple ? [...files, ...selected] : selected;
    setFiles(nextFiles);
    onFilesChange?.(nextFiles);
  };

  const removeFile = (indexToRemove: number) => {
    const nextFiles = files.filter((_, index) => index !== indexToRemove);
    setFiles(nextFiles);
    if (nextFiles.length === 0 && inputRef.current) {
      inputRef.current.value = "";
    }
    onFilesChange?.(nextFiles);
  };

  return (
    <div
      className={`hobiui-file-upload ${className}`.trim()}
      data-invalid={invalid ? "true" : undefined}
    >
      <div className="hobiui-file-upload__dropzone">
        <input
          {...props}
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={multiple}
          disabled={disabled}
          aria-invalid={invalid ? true : props["aria-invalid"]}
          className="hobiui-file-upload__input"
          onChange={handleChange}
        />
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel ?? messages.fileUpload.chooseFiles}
        </Button>
        <span className="hobiui-file-upload__meta">
          {files.length === 0 ? (emptyLabel ?? messages.fileUpload.noFileSelected) : `${files.length}`}
        </span>
      </div>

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
