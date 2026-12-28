import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { ToolBrowser } from "@/components/tools/ToolBrowser";
import { registry } from "@/lib/registry";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));

beforeEach(() =>
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: false })),
  ),
);
afterEach(() => vi.unstubAllGlobals());

const tools = [registry.getTool("word-counter")!, registry.getTool("json-formatter")!];
const props = {
  title: "The Toolbox",
  tools,
  onQuery: vi.fn(),
  renderToolLink: (_tool: unknown, children: ReactNode, className: string) => (
    <a className={className}>{children}</a>
  ),
  renderBackLink: (children: ReactNode, className: string) => (
    <a className={className}>{children}</a>
  ),
  renderExpandLink: (_tool: unknown, children: ReactNode, className: string) => (
    <a className={className}>{children}</a>
  ),
};

describe("live tool browser", () => {
  it("keeps entered text when expanding or collapsing the same tool", () => {
    const { rerender } = render(<ToolBrowser {...props} selectedSlug="word-counter" />);
    fireEvent.change(screen.getByLabelText("Text to count"), {
      target: { value: "Keep my input" },
    });
    rerender(<ToolBrowser {...props} selectedSlug="word-counter" expanded />);
    expect(screen.getByLabelText("Text to count")).toHaveValue("Keep my input");
    rerender(<ToolBrowser {...props} selectedSlug="word-counter" />);
    expect(screen.getByLabelText("Text to count")).toHaveValue("Keep my input");
  });

  it("opens the selected registered tool and clears the old workspace when switching tools", () => {
    const { rerender } = render(<ToolBrowser {...props} selectedSlug="word-counter" />);
    fireEvent.change(screen.getByLabelText("Text to count"), { target: { value: "Private text" } });
    rerender(<ToolBrowser {...props} selectedSlug="json-formatter" />);
    expect(screen.queryByLabelText("Text to count")).not.toBeInTheDocument();
    rerender(<ToolBrowser {...props} selectedSlug="word-counter" />);
    expect(screen.getByLabelText("Text to count")).toHaveValue("");
  });
});
