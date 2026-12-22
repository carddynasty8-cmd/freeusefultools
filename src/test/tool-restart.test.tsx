import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RestartButton } from "@/components/tools/workspace";

afterEach(() => vi.unstubAllGlobals());

describe("tool start-over behavior", () => {
  it("resets first and returns to the tool beginning after the layout update", () => {
    let frame: FrameRequestCallback | undefined;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frame = callback; return 1; });
    const reset = vi.fn();
    const { container } = render(<><header id="tool-start">Tool beginning</header><RestartButton onRestart={reset}>Create another</RestartButton></>);
    const heading = container.querySelector("header")!;
    const scroll = vi.fn();
    heading.scrollIntoView = scroll;
    fireEvent.click(screen.getByRole("button", { name: "Create another" }));
    expect(reset).toHaveBeenCalledOnce();
    expect(scroll).not.toHaveBeenCalled();
    expect(frame).toBeDefined();
    frame!(0);
    expect(scroll).toHaveBeenCalledExactlyOnceWith({ behavior: "instant", block: "start" });
  });

  it("does not reset or scroll while its action is disabled", () => {
    const reset = vi.fn();
    const frame = vi.fn();
    vi.stubGlobal("requestAnimationFrame", frame);
    render(<RestartButton onRestart={reset} disabled>Create another</RestartButton>);
    fireEvent.click(screen.getByRole("button", { name: "Create another" }));
    expect(reset).not.toHaveBeenCalled();
    expect(frame).not.toHaveBeenCalled();
  });
});