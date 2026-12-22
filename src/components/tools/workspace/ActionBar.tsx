import { Loader2, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { RestartButton } from "./RestartButton";

interface ActionBarProps {
  onProcess: () => void;
  /** Leave out to show only the main action. */
  onReset?: () => void;
  processLabel?: string;
  resetLabel?: string;
  /** False until the tool has what it needs (for example, a file). */
  canProcess?: boolean;
  isProcessing?: boolean;
}

/** The main action and Reset, stacked on phones. */
export function ActionBar({
  onProcess,
  onReset,
  processLabel = "Process",
  resetLabel = "Reset",
  canProcess = true,
  isProcessing = false,
}: ActionBarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button
        type="button"
        size="lg"
        className="sm:flex-1"
        onClick={onProcess}
        disabled={!canProcess || isProcessing}
      >
        {isProcessing ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        {isProcessing ? "Working…" : processLabel}
      </Button>
      {onReset ? (
        <RestartButton size="lg" onRestart={onReset} disabled={isProcessing}>
          <RotateCcw aria-hidden="true" />
          {resetLabel}
        </RestartButton>
      ) : null}
    </div>
  );
}
