import { getApiBaseUrl } from "@/lib/api/health";
import type { Snapshot } from "@/lib/demo/contracts";

export class DemoRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function requestApi<T>(
  session: string,
  path = "/demo/snapshot",
  revision?: number,
  reason = "",
  signal?: AbortSignal,
  payload?: unknown,
): Promise<T> {
  const base = getApiBaseUrl();
  if (!base)
    throw new DemoRequestError(
      "NEXT_PUBLIC_API_URL is not configured. Start FastAPI and configure the API URL to use the functional demo.",
      0,
    );
  const post = revision !== undefined || payload !== undefined;
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: post ? "POST" : "GET",
      cache: "no-store",
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(10000)])
        : AbortSignal.timeout(10000),
      headers: {
        ...(session ? { "X-Demo-Session": session } : {}),
        ...(!post ? {} : { "Content-Type": "application/json" }),
      },
      ...(!post
        ? {}
        : {
            body: JSON.stringify(
              payload ?? { expectedRevision: revision, reason },
            ),
          }),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw error;
    if (error instanceof DOMException && error.name === "TimeoutError")
      throw new DemoRequestError(
        "Demo request timed out. Refresh before retrying; the server may have recorded the action.",
        408,
      );
    throw new DemoRequestError(
      "Demo engine unavailable. Check the FastAPI connection and retry; displayed values have not been updated.",
      0,
    );
  }
  const body = await response.json().catch(() => {
    throw new DemoRequestError(
      "Control service returned an unreadable response. Refresh before retrying.",
      502,
    );
  });
  if (!response.ok)
    throw new DemoRequestError(
      typeof body.detail === "string"
        ? body.detail
        : "Demo action was rejected by the API.",
      response.status,
    );
  return body as T;
}

export async function requestDemo(
  session: string,
  path = "/demo/snapshot",
  revision?: number,
  reason = "",
  signal?: AbortSignal,
  payload?: unknown,
): Promise<Snapshot> {
  const body = await requestApi<Snapshot>(
    session,
    path,
    revision,
    reason,
    signal,
    payload,
  );
  if (
    typeof body.revision !== "number" ||
    !body.financial ||
    !body.release ||
    !Array.isArray(body.validation)
  )
    throw new DemoRequestError(
      "The API returned an incompatible account snapshot.",
      502,
    );
  return body;
}
