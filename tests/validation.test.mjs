// Run with `npm test`: compiles src/ and tests the pure rules in build/js/
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fieldNames,
  validateField,
  validateForm,
} from "../build/js/validation.js";

const validValues = {
  firstName: "John",
  lastName: "Appleseed",
  email: "email@example.com",
  queryType: "general",
  message: "Hello",
  consent: "on",
};

test("a complete form has no errors", () => {
  assert.deepEqual(validateForm(validValues), {});
});

test("an empty form has an error for every field, in page order", () => {
  const errors = validateForm({});
  assert.deepEqual(Object.keys(errors), fieldNames);
  assert.equal(errors.firstName, "This field is required");
  assert.equal(errors.queryType, "Please select a query type");
  assert.equal(
    errors.consent,
    "To submit this form, please consent to being contacted",
  );
});

test("whitespace alone does not count as an answer", () => {
  assert.equal(
    validateField("message", { message: "   " }),
    "This field is required",
  );
});

test("an empty email is required, a malformed one is invalid", () => {
  assert.equal(validateField("email", { email: "" }), "This field is required");
  for (const email of ["email#example.com", "a@b", "a b@c.com", "@c.com"]) {
    assert.equal(
      validateField("email", { email }),
      "Please enter a valid email address",
      email,
    );
  }
});

test("surrounding spaces in an email are allowed", () => {
  assert.equal(validateField("email", { email: " a@b.co " }), "");
});
