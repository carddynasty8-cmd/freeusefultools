import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  ActionBar,
  DownloadButton,
  ResultPreview,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "@/components/tools/workspace";
import { getToolImplementation } from "@/components/tools/implementations";
import { TOOLS } from "@/data/tools";

describe("shared tool workspace parts", () => {
  it("hands picked files to the tool, one at a time unless multiple is set", () => {
    const onFiles = vi.fn();
    render(<UploadArea onFiles={onFiles} accept="image/*" />);
    const input = screen.getByLabelText("Choose a file");
    const files = [new File(["a"], "a.png"), new File(["b"], "b.png")];
    fireEvent.change(input, { target: { files } });
    expect(onFiles).toHaveBeenCalledWith([files[0]]);
    expect(screen.getByRole("button", { name: "Browse Files" })).toBeEnabled();
  });

  it("disables processing until the tool is ready and while it is working", () => {
    const onProcess = vi.fn();
    const onReset = vi.fn();
    const { rerender } = render(
      <ActionBar
        onProcess={onProcess}
        onReset={onReset}
        processLabel="Compress"
        canProcess={false}
      />,
    );
    expect(screen.getByRole("button", { name: "Compress" })).toBeDisabled();
    rerender(<ActionBar onProcess={onProcess} onReset={onReset} processLabel="Compress" />);
    fireEvent.click(screen.getByRole("button", { name: "Compress" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onProcess).toHaveBeenCalledTimes(1);
    expect(onReset).toHaveBeenCalledTimes(1);
    rerender(<ActionBar onProcess={onProcess} onReset={onReset} isProcessing />);
    expect(screen.getByRole("button", { name: "Working…" })).toBeDisabled();
  });

  it("shows the result and download only once processing is done", () => {
    const actions = <DownloadButton href="blob:result" fileName="out.png" />;
    const { rerender } = render(
      <ToolWorkspace sidebar={<SettingsPanel>options</SettingsPanel>}>
        <ResultPreview status="idle" actions={actions}>
          finished
        </ResultPreview>
      </ToolWorkspace>,
    );
    expect(screen.queryByText("finished")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Download" })).not.toBeInTheDocument();
    rerender(
      <ResultPreview status="done" actions={actions}>
        finished
      </ResultPreview>,
    );
    expect(screen.getByText("finished")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download" })).toHaveAttribute("download", "out.png");
    rerender(<ResultPreview status="error" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("keeps the download disabled when there is no file", () => {
    render(<DownloadButton href={undefined} fileName="out.png" />);
    expect(screen.getByRole("button", { name: "Download" })).toBeDisabled();
  });
});

describe("tool implementations", () => {
  it("renders working workspaces only for implemented tools", () => {
    expect(
      TOOLS.filter((tool) => getToolImplementation(tool) !== undefined).map((tool) => tool.slug),
    ).toEqual(["background-remover", "image-compressor", "image-resizer", "image-converter", "color-palette-generator", "sticker-sheet-maker", "pattern-generator", "qr-code-generator"]);
  });
});
