import type { ValidationIssue } from "./validation-result.js";

export function validateRequiredString(
  value: unknown,
  field: string,
  minLength = 1,
  maxLength = 255
): ValidationIssue[] {
  if (typeof value !== "string") {
    return [{ field, message: "Must be a string" }];
  }

  const normalized = value.trim();

  if (normalized.length < minLength) {
    return [{
      field,
      message: `Must contain at least ${minLength} characters`
    }];
  }

  if (normalized.length > maxLength) {
    return [{
      field,
      message: `Must contain at most ${maxLength} characters`
    }];
  }

  return [];
}

export function validatePositiveInteger(
  value: unknown,
  field: string
): ValidationIssue[] {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    return [{ field, message: "Must be an integer" }];
  }

  if (value <= 0) {
    return [{ field, message: "Must be greater than zero" }];
  }

  return [];
}