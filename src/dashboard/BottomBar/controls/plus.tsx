import { useEffect, useRef, useState } from "react";
import './Plus.css'
interface PlusProps {
  onFilesSelected?: (files: FileList) => void;
  instruction?: string;
  onInstructionChange?: (value: string) => void;
  instructionEnabled?: boolean;
  onInstructionEnabledChange?: (enabled: boolean) => void;
  addFiles: (incoming: FileList | null) => void
}

export const Plus = ({
  onFilesSelected,
  instruction = "",
  onInstructionChange,
  instructionEnabled = true,
  onInstructionEnabledChange,
  addFiles
}: PlusProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasActiveInstruction =
    instructionEnabled && instruction.trim().length > 0;

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleAddFileClick = () => {
    setIsOpen(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onFilesSelected?.(files);
    }
    event.target.value = "";
  };

  return (
    <div className="plus-menu-container" ref={containerRef}>
      <button
        type="button"
        className={`plus-icon-wrapper ${hasActiveInstruction ? "has-instruction" : ""}`}
        aria-label="Open menu: attach file or set persistent AI instruction"
        aria-expanded={isOpen}
        title={
          hasActiveInstruction
            ? `Persistent AI instruction active on every run: ${instruction}`
            : "Add file or set AI instruction (kept on every run)"
        }
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 32 32"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
          className="plus-btn-icon"
        >
          <path d="M16 2 L16 30 M2 16 L30 16" />
        </svg>
      </button>

      {/* Kommunikálja a felületen, hogy van aktív, minden futásnál élő AI instruction */}
      {hasActiveInstruction && (
        <span
          className="plus-active-badge"
          title={`Kept on every run: ${instruction}`}
        >
          AI instruction (every run): {instruction}
        </span>
      )}

      {isOpen && (
        <div
          className="plus-popover"
          role="dialog"
          aria-label="Attach file and persistent AI instruction"
        >
          <button
            type="button"
            className="plus-popover-item"
            onClick={handleAddFileClick}
          >
            <span className="plus-item-title">Add file</span>
            <span className="plus-item-meta">Attach files to this message</span>
          </button>

          <div className="plus-popover-divider" role="separator" />

          <div className="plus-instruction-box">
            <div className="plus-instruction-header">
              <div>
                <div className="plus-section-title">AI instruction</div>
                <div className="plus-section-hint">
                  Kept in mind on every run until cleared or paused
                </div>
              </div>

              <label className="plus-toggle">
                <input
                  type="checkbox"
                  checked={instructionEnabled}
                  onChange={(e) =>
                    onInstructionEnabledChange?.(e.target.checked)
                  }
                />
                <span>Active</span>
              </label>
            </div>

            <textarea
              className="plus-instruction-textarea"
              rows={3}
              placeholder="Write anything for the AI to remember on every run (e.g. Always reply in concise Hungarian with code examples)..."
              value={instruction}
              onChange={(e) => onInstructionChange?.(e.target.value)}
            />

            <div className="plus-instruction-footer">
              <span className="plus-status-note">
                {hasActiveInstruction
                  ? "Sent with every run"
                  : instruction.trim().length > 0
                    ? "Paused (not sent)"
                    : "Empty — no extra rule"}
              </span>

              {instruction.length > 0 && (
                <button
                  type="button"
                  className="plus-clear-btn"
                  onClick={() => onInstructionChange?.("")}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        style={{ display: "none" }}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.gif,.webp,.heic,.heif,.pdf,.txt,.md,.csv"
        onChange={async (e) => {
            addFiles(e.target.files);
            e.target.value = "";
        }}
    />
    </div>
  );
};