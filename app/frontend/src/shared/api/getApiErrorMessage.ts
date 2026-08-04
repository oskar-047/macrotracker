import { HttpError } from "./HttpError";

export type ApiErrorMessages = {
  defaultClientError: string;
  defaultServerError: string;
  fallback: string;
  statusMessages: Partial<Record<number, string>>;
};

export function getApiErrorMessage(error: unknown, messages: ApiErrorMessages): string {
  if (error instanceof HttpError) {
    if (error.status < 500) {
      const problemMessage = getProblemDetailMessage(error.body);

      if (problemMessage) {
        return problemMessage;
      }
    }

    return getStatusMessage(error.status, messages);
  }

  if (error instanceof Error) {
    return error.message;
  }

  return messages.fallback;
}

function getProblemDetailMessage(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return null;
  }

  if ("detail" in body && typeof body.detail === "string" && body.detail.trim().length > 0) {
    return body.detail;
  }

  if ("title" in body && typeof body.title === "string" && body.title.trim().length > 0) {
    return body.title;
  }

  return null;
}

function getStatusMessage(status: number, messages: ApiErrorMessages): string {
  const statusMessage = messages.statusMessages[status];

  if (statusMessage) {
    return statusMessage;
  }

  if (status >= 500) {
    return messages.defaultServerError;
  }

  if (status >= 400) {
    return messages.defaultClientError;
  }

  return messages.fallback;
}
