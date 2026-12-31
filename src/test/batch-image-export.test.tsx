import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { forgetActivation, rememberActivation } from "@/lib/premium";
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/components/tools/workspace/image-file", () => ({
  openLocalImage: vi.fn(() => {
    throw new Error("Raw exports must not decode images");
  }),
}));
beforeEach(() => {
  forgetActivation();
  URL.createObjectURL = vi.fn(() => "blob:batch-result");
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => {
  cleanup();
  forgetActivation();
});
describe("Lifetime batch exports", () => {
  it("keeps the new picker unavailable to free visitors", () => {
    const transformFile = vi.fn();
    render(<BatchImageExport settingsKey="a" transformFile={transformFile} />);
    expect(screen.queryByLabelText("Choose files")).toBeNull();
    expect(
      screen.getByText("This tool and its existing free downloads stay free."),
    ).toBeInTheDocument();
    expect(transformFile).not.toHaveBeenCalled();
  });
  it("processes raw files sequentially and clears old exports on settings changes", async () => {
    rememberActivation("TBX-TEST-TEST-TEST");
    const processed: string[] = [];
    const transformFile = vi.fn(async (file: File) => {
      processed.push(file.name);
      return {
        blob: Object.assign(new Blob(["export"]), {
          arrayBuffer: async () => new TextEncoder().encode("export").buffer,
        }),
        name: file.name,
      };
    });
    const { rerender } = render(<BatchImageExport settingsKey="a" transformFile={transformFile} />);
    fireEvent.change(screen.getByLabelText("Choose files"), {
      target: { files: [new File(["1"], "one.png"), new File(["2"], "two.png")] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Export batch" }));
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Download batch ZIP" })).toHaveAttribute(
        "href",
        "blob:batch-result",
      ),
    );
    expect(processed).toEqual(["one.png", "two.png"]);
    rerender(<BatchImageExport settingsKey="b" transformFile={transformFile} />);
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Download batch ZIP" })).toBeNull(),
    );
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:batch-result");
  });
  it("does not offer a partial ZIP when a file fails", async () => {
    rememberActivation("TBX-TEST-TEST-TEST");
    const transformFile = vi
      .fn()
      .mockResolvedValueOnce({
        blob: Object.assign(new Blob(["ok"]), {
          arrayBuffer: async () => new TextEncoder().encode("ok").buffer,
        }),
        name: "one.png",
      })
      .mockRejectedValueOnce(new Error("Invalid SVG"));
    render(<BatchImageExport settingsKey="a" transformFile={transformFile} />);
    fireEvent.change(screen.getByLabelText("Choose files"), {
      target: { files: [new File(["1"], "one.svg"), new File(["2"], "two.svg")] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Export batch" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Invalid SVG"));
    expect(screen.queryByRole("link", { name: "Download batch ZIP" })).toBeNull();
  });
});
