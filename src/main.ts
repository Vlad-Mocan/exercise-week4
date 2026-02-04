type Role = "intern" | "mentor" | "admin";

export type User = {
  id: string;
  email: string;
  role: Role;
};

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function isUser(argument: unknown): argument is User {
  if (
    argument === null ||
    typeof argument !== "object" ||
    Array.isArray(argument)
  ) {
    return false;
  }
  if ("id" in argument && "email" in argument && "role" in argument) {
    if (
      typeof argument.id === "string" &&
      typeof argument.email === "string" &&
      (argument.role === "intern" ||
        argument.role === "mentor" ||
        argument.role === "admin")
    ) {
      return true;
    }
  }
  return false;
}

function validateUser(argument: unknown): Result<User> {
  if (!argument) {
    return { ok: false, error: "The argument is empty, null or undefined" };
  }

  if (typeof argument !== "object") {
    return { ok: false, error: "The argument is not an object" };
  }

  if (Array.isArray(argument)) {
    return { ok: false, error: "The argument is an array" };
  }

  if (!("id" in argument)) {
    return { ok: false, error: "The provided input is missing the key: id" };
  } else {
    if (typeof argument.id !== "string") {
      return {
        ok: false,
        error: `The key id of the provided input has the type ${typeof argument.id} instead of string`,
      };
    }
  }

  if (!("email" in argument)) {
    return { ok: false, error: "The provided input is missing the key: email" };
  } else {
    if (typeof argument.email !== "string") {
      return {
        ok: false,
        error: `The key email of the provided input has the type ${typeof argument.email} instead of string`,
      };
    }
  }

  if (!("role" in argument)) {
    return { ok: false, error: "The provided input is missing the key: role" };
  } else {
    if (
      argument.role !== "intern" &&
      argument.role !== "mentor" &&
      argument.role !== "admin"
    ) {
      return {
        ok: false,
        error: `The key role of the provided input has the literal type ${argument.role} instead one of: intern, mentor, admin`,
      };
    }
  }
  if (isUser(argument)) {
    return { ok: true, value: argument };
  }

  return { ok: false, error: "Invalid User shape" };
}

export function parseUserConfig(input: string): Result<User> {
  try {
    const parsedInput: unknown = JSON.parse(input);
    return validateUser(parsedInput);
  } catch (error) {
    return { ok: false, error: `Invalid JSON: ${error}` };
  }
}

const inputs = [
  `{"id":"u1","email":"a@b.com","role":"intern"}`, // ok
  `{"id":"u2","email":"a@b.com","role":"boss"}`, // shape error
  `{"id":123,"email":"a@b.com","role":"intern"}`, // shape error
];

const multipleUsers = `[
  {"id":"u1","email":"a@b.com","role":"intern"},
  {"id":"u2","email":"a@d.com","role":"intern"},
  {"id":"123","email":"a@b.com","role":"intern"}
]`;

export function parseUsersConfig(input: string): Result<User[]> {
  try {
    const parsedInput = JSON.parse(input);
    if (!Array.isArray(parsedInput)) {
      return {
        ok: false,
        error: `The input provided is ${typeof parsedInput} instead of an array`,
      };
    }

    if (parsedInput.length === 0)
      return { ok: false, error: "Empty user list" };

    const validUsers: User[] = [];
    const errors: string[] = [];

    parsedInput.forEach((input, index) => {
      const result = validateUser(input);
      if (result.ok) {
        validUsers.push(result.value);
      } else {
        errors.push(`Error for index ${index}: ${result.error}`);
      }
    });

    if (errors.length > 0) {
      const errorMessagesFormat = errors.join(". ");
      return { ok: false, error: errorMessagesFormat };
    }
    return { ok: true, value: validUsers };
  } catch (error) {
    return { ok: false, error: `JSON Parse error: ${error}` };
  }
}

inputs.forEach((input) => {
  console.log(parseUserConfig(input));
});

console.log(parseUsersConfig(multipleUsers));
