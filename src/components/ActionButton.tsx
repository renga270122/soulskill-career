import type { ReactNode } from "react";
import { useAction } from "@/lib/feedback";
import { Button, type ButtonProps } from "./ui/button";

/**
 * A button for one async action: spinner and in-progress label while it runs,
 * repeat clicks ignored, success toast when given, error toast with Try again.
 */
export function ActionButton({ onAction, loadingText, success, error = "That didn’t work. Please try again.", children, ...props }: Omit<ButtonProps, "onClick" | "loading" | "asChild"> & { onAction: () => Promise<unknown>; loadingText: string; success?: string; error?: string; children: ReactNode }) {
  const { run, pending } = useAction(onAction, success ? { success, error } : { error });
  return <Button type="button" {...props} loading={pending} loadingText={loadingText} onClick={() => void run()}>{children}</Button>;
}
