import { isAxiosError } from "axios";

/** The backend's ProblemDetail: `code` is stable and maps to copy; `detail` is English for logs. */
export interface ApiProblem {
  readonly status: number;
  readonly code: string | null;
  readonly blocker?: string;
  readonly blockedMemberName?: string;
}

export function toApiProblem(error: unknown): ApiProblem {
  if (isAxiosError(error) && error.response) {
    const data = error.response.data as { code?: unknown } | undefined;
    return {
      ...(typeof data === "object" && data !== null ? data : {}),
      status: error.response.status,
      code: typeof data?.code === "string" ? data.code : null,
    };
  }
  return { status: 0, code: null };
}

export function problemCode(error: unknown): string | null {
  return toApiProblem(error).code;
}
