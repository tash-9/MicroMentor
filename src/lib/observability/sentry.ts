export function captureServerException(error: unknown, extra?: Record<string, unknown>) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("[sentry]", message, extra ? JSON.stringify(Object.keys(extra)) : "");
}

export function captureClientException(error: unknown) {
  console.error("[sentry:client]", error instanceof Error ? error.message : "error");
}
