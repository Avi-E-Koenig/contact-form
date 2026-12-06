// Pure validation rules: no DOM here, so `npm test` can run them in Node.

export type FieldName =
  "firstName" | "lastName" | "email" | "queryType" | "message" | "consent";

export type FormValues = Partial<Record<FieldName, string>>;
export type FormErrors = Partial<Record<FieldName, string>>;

// A rule returns the error message, or "" when the value is valid
type Rule = (value: string) => string;

const REQUIRED_MESSAGE = "This field is required";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const required: Rule = (value) => (value.trim() ? "" : REQUIRED_MESSAGE);

export const validations: Record<FieldName, Rule> = {
  firstName: required,
  lastName: required,
  email: (value) =>
    required(value) ||
    (EMAIL_PATTERN.test(value.trim())
      ? ""
      : "Please enter a valid email address"),
  queryType: (value) => (value ? "" : "Please select a query type"),
  message: required,
  consent: (value) =>
    value ? "" : "To submit this form, please consent to being contacted",
};

// Field order matches the page, so the first error is the first field to fix
export const fieldNames = Object.keys(validations) as FieldName[];

export function validateField(name: FieldName, values: FormValues): string {
  return validations[name](values[name] ?? "");
}

// An unchecked radio group or checkbox is missing from the form data, so a
// missing value is checked as ""
export function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  for (const name of fieldNames) {
    const message = validateField(name, values);
    if (message) errors[name] = message;
  }
  return errors;
}
