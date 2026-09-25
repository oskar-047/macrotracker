import { getApiErrorMessage } from "@/shared/api/getApiErrorMessage";

type ApiErrorMessageProps = {
  error: unknown;
};

export function ApiErrorMessage({ error }: ApiErrorMessageProps) {
  if (!error) {
    return null;
  }

  const message = getApiErrorMessage(error, {
    defaultClientError: "The request could not be completed.",
    defaultServerError: "The server could not complete the request.",
    fallback: "An unexpected error occurred.",
    statusMessages: {},
  });

  return (
    <p className="text-status-danger text-sm" role="alert">
      {message}
    </p>
  );
}
