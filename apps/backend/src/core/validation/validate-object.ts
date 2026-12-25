import type {
  ValidationIssue,
  ValidationResult
} from "./validation-result.js";

export function validateObject<T>(
  value: unknown,
  allowedFields: readonly string[],
  validate: (input: Record<string, unknown>) => ValidationIssue[],
  transform: (input: Record<string, unknown>) => T
): ValidationResult<T> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return {
      success: false,
      issues: [
        {
          field: "body",
          message: "Must be a JSON object"
        }
      ]
    };
  }

  const input = value as Record<string, unknown>;

  const unexpectedFields = Object.keys(input)
    .filter((field) => !allowedFields.includes(field));

  const issues: ValidationIssue[] = [
    ...unexpectedFields.map((field) => ({
      field,
      message: "Unexpected field"
    })),
    ...validate(input)
  ];

  if (issues.length > 0) {
    return {
      success: false,
      issues
    };
  }

  return {
    success: true,
    data: transform(input)
  };
}