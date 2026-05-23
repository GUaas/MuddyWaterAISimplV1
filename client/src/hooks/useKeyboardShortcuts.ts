import { useEffect } from "react";

interface ShortcutHandlers {
  onSimplify?: () => void;
  onNewSimplify?: () => void;
  onDownload?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      if (isCtrlOrMeta && e.key === "Enter") {
        e.preventDefault();
        handlers.onSimplify?.();
      }

      if (isCtrlOrMeta && e.key === "n") {
        e.preventDefault();
        handlers.onNewSimplify?.();
      }

      if (isCtrlOrMeta && e.key === "s") {
        e.preventDefault();
        handlers.onDownload?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlers]);
}
