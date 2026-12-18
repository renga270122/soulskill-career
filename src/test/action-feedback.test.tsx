import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useRef } from "react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FieldError, invalidProps, useFormErrors } from "@/components/FieldError";
import { careerFieldId, errorsById } from "@/lib/form-errors";
import { deleteWithUndo, flushDeletes, UNDO_MS, useHiddenIds } from "@/lib/undo-delete";

vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));

describe("undo deletion", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(async () => {
    await act(async () => { await flushDeletes(); });
    vi.clearAllTimers();
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it("restores a hidden item and cancels its deletion when Undo is chosen", async () => {
    const run = vi.fn(async () => undefined);
    const after = vi.fn(async () => undefined);
    const { result } = renderHook(() => useHiddenIds());

    act(() => deleteWithUndo({ id: "resume-undo", label: "Resume", run, after }));
    expect(result.current.has("resume-undo")).toBe(true);
    expect(run).not.toHaveBeenCalled();

    const options = vi.mocked(toast).mock.calls[0]?.[1] as unknown as { action: { onClick: () => void } };
    act(() => options.action.onClick());
    expect(result.current.has("resume-undo")).toBe(false);

    await act(async () => { await vi.advanceTimersByTimeAsync(UNDO_MS + 1); });
    expect(run).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });

  it("deletes once after five seconds and makes a repeated request harmless", async () => {
    const run = vi.fn(async () => undefined);
    const after = vi.fn(async () => undefined);
    const { result } = renderHook(() => useHiddenIds());
    const options = { id: "resume-commit", label: "Resume", run, after };

    act(() => {
      deleteWithUndo(options);
      deleteWithUndo(options);
    });
    await act(async () => { await vi.advanceTimersByTimeAsync(UNDO_MS - 1); });
    expect(run).not.toHaveBeenCalled();

    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(run).toHaveBeenCalledTimes(1);
    expect(after).toHaveBeenCalledTimes(1);
    expect(result.current.has("resume-commit")).toBe(false);
  });
});

const validationErrors = {
  "career-full_name": "This field is required",
  "career-email": "Enter a valid email",
};

function ExampleForm() {
  const form = useFormErrors(validationErrors);
  const root = useRef<HTMLFormElement>(null);
  return (
    <form ref={root} onBlur={form.onBlur} onSubmit={event => { event.preventDefault(); form.check(root.current); }} noValidate>
      <label htmlFor="career-full_name">Full name</label>
      <input id="career-full_name" {...invalidProps("career-full_name", form.visible)} />
      <FieldError id="career-full_name" errors={form.visible} />
      <label htmlFor="career-email">Email</label>
      <input id="career-email" {...invalidProps("career-email", form.visible)} />
      <FieldError id="career-email" errors={form.visible} />
      <button type="submit">Save</button>
    </form>
  );
}

describe("form validation feedback", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
  });
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it("maps nested career issues to their inputs and keeps the first plain message", () => {
    const errors = errorsById([
      { path: ["content", "experience", 0, "end"], message: "End date must be after the start date" },
      { path: ["content", "experience", 0, "end"], message: "A later duplicate" },
      { path: ["content", "full_name"], message: "Too small: expected string to have >=1 characters" },
    ], careerFieldId);

    expect(errors).toEqual({
      "experience-0-end": "End date must be after the start date",
      "career-full_name": "This field is required",
    });
  });

  it("shows an error after leaving its field, then reveals all errors and focuses the first on submit", () => {
    render(<ExampleForm />);
    const name = screen.getByLabelText("Full name");
    const email = screen.getByLabelText("Email");

    expect(screen.queryByText("This field is required")).not.toBeInTheDocument();
    fireEvent.blur(name);
    expect(screen.getByText("This field is required")).toBeVisible();
    expect(screen.queryByText("Enter a valid email")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Enter a valid email")).toBeVisible();
    expect(email).toHaveAttribute("aria-describedby", "career-email-error");
    act(() => { vi.advanceTimersByTime(80); });
    expect(name).toHaveFocus();
  });
});
