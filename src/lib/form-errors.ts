export type FieldErrors = Record<string, string>;
type Issue = { path: readonly (string | number)[]; message: string };

const lastField: Record<string, string> = { experience: "end", education: "end", skills: "name", projects: "name", certifications: "name" };

/** The id of the input a resume or profile validation issue belongs to. */
export function careerFieldId(path: readonly (string | number)[]): string | null {
  if (path[0] === "title") return "resume-title";
  if (path[0] === "target_role") return "resume-role";
  const p = path[0] === "content" ? path.slice(1) : path;
  const [group, index, key] = p;
  if (typeof group !== "string") return null;
  if (p.length === 1) return `career-${group}`;
  if (typeof index !== "number") return null;
  return `${group}-${index}-${typeof key === "string" ? key : lastField[group] ?? "name"}`;
}

/** Schema wording for people: default length and range messages become plain sentences. */
export function plainIssue(message: string): string {
  const max = /at most (\d+) character/.exec(message);
  if (max) return `Keep this under ${max[1]} characters`;
  if (/at least 1 character|expected string to have >=1 characters|^Required$/i.test(message)) return "This field is required";
  if (/^Number must be|Expected number/i.test(message)) return "Enter a valid number";
  return message;
}

/** First message per field, keyed by input id. */
export function errorsById(issues: readonly Issue[], toId: (path: readonly (string | number)[]) => string | null): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of issues) {
    const id = toId(issue.path);
    if (id && !out[id]) out[id] = plainIssue(issue.message);
  }
  return out;
}

/** Scrolls to and focuses the first field marked invalid. */
export function focusFirstError(root: ParentNode = document) {
  const field = root.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!field) return false;
  field.scrollIntoView({ block: "center", behavior: "smooth" });
  field.focus({ preventScroll: true });
  return true;
}
