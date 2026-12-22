import { Button, type ButtonProps } from "@/components/ui/button";

interface RestartButtonProps extends Omit<ButtonProps, "onClick" | "asChild"> {
  onRestart: () => void;
}

/** Reset first, then return to the tool heading after its updated layout commits. */
export function RestartButton({ onRestart, variant = "outline", type = "button", ...props }: RestartButtonProps) {
  return <Button {...props} variant={variant} type={type} onClick={() => {
    onRestart();
    requestAnimationFrame(() => {
      document.getElementById("tool-start")?.scrollIntoView({ behavior: "instant", block: "start" });
    });
  }} />;
}
