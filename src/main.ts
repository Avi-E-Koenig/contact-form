import {
  fieldNames,
  validateField,
  validateForm,
  type FieldName,
  type FormErrors,
  type FormValues,
} from "./validation.js";

// Throws at start-up if the markup changes, instead of failing on submit
function requireElement<T extends Element>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`${selector} not found`);
  return element;
}

const form = requireElement<HTMLFormElement>("#contact-form");
const toast = requireElement<HTMLElement>("#success-toast");
const TOAST_DURATION_MS = 5000;
let toastTimer: number | undefined;

// Each field's controls (one input, or the two radios) and its error element
interface Field {
  controls: (HTMLInputElement | HTMLTextAreaElement)[];
  error: HTMLElement;
}

const fields = new Map<FieldName, Field>();
for (const name of fieldNames) {
  const error = requireElement<HTMLElement>(`[data-error-for="${name}"]`, form);
  const controls = [
    ...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      `[name="${name}"]`,
    ),
  ];
  fields.set(name, { controls, error });
}

let submittedOnce = false;

function readValues(): FormValues {
  const values: FormValues = {};
  for (const [name, value] of new FormData(form)) {
    if (typeof value === "string") values[name as FieldName] = value;
  }
  return values;
}

// aria-describedby is set only while the error shows, so a valid field is
// not described by an empty message
function showError(field: Field, message: string): void {
  field.error.textContent = message;
  field.error.hidden = false;
  for (const control of field.controls) {
    control.setAttribute("aria-invalid", "true");
    control.setAttribute("aria-describedby", field.error.id);
  }
}

function clearError(field: Field): void {
  field.error.textContent = "";
  field.error.hidden = true;
  for (const control of field.controls) {
    control.removeAttribute("aria-invalid");
    control.removeAttribute("aria-describedby");
  }
}

function renderErrors(errors: FormErrors): void {
  for (const [name, field] of fields) {
    const message = errors[name];
    if (message) showError(field, message);
    else clearError(field);
  }
}

// Focus moves to the first field to fix; the screen reader then reads its
// label, "invalid" and the error message together
function focusFirstError(errors: FormErrors): void {
  const firstName = fieldNames.find((name) => errors[name]);
  if (firstName) fields.get(firstName)?.controls[0]?.focus();
}

function handleSubmit(event: SubmitEvent): void {
  event.preventDefault();
  submittedOnce = true;
  const errors = validateForm(readValues());
  renderErrors(errors);
  if (Object.keys(errors).length > 0) {
    focusFirstError(errors);
    return;
  }
  form.reset();
  submittedOnce = false;
  showToast();
}

// Hidden first, so a second success inside the 5 seconds is announced again
function showToast(): void {
  window.clearTimeout(toastTimer);
  toast.hidden = true;
  requestAnimationFrame(() => {
    toast.hidden = false;
  });
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, TOAST_DURATION_MS);
}

// After a failed submit, an error clears as soon as its field is fixed.
// New errors only appear on the next submit, never while typing.
function handleFix(event: Event): void {
  if (!submittedOnce) return;
  const name = (event.target as HTMLInputElement).name as FieldName;
  const field = fields.get(name);
  if (field && !validateField(name, readValues())) clearError(field);
}

form.addEventListener("submit", handleSubmit);
form.addEventListener("input", handleFix);
form.addEventListener("change", handleFix);
