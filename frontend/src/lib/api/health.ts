export type HealthResponse = {
  status: string;
  service: string;
};

export type HealthFailureKind = "config" | "network" | "http";

export class HealthRequestError extends Error {
  readonly kind: HealthFailureKind;

  constructor(message: string, kind: HealthFailureKind) {
    super(message);
    this.name = "HealthRequestError";
    this.kind = kind;
  }
}

export function getApiBaseUrl(): string | undefined {
  const value = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!value) {
    return undefined;
  }
  return value.replace(/\/$/, "");
}

export async function fetchBackendHealth(
  signal?: AbortSignal
): Promise<HealthResponse> {
  const baseUrl = getApiBaseUrl();

  if (!baseUrl) {
    throw new HealthRequestError(
      "NEXT_PUBLIC_API_URL is not configured",
      "config"
    );
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/health`, {
      method: "GET",
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new HealthRequestError("Backend request failed", "network");
  }

  if (!response.ok) {
    throw new HealthRequestError("Backend request failed", "http");
  }

  const data = (await response.json()) as HealthResponse;

  if (typeof data.status !== "string" || typeof data.service !== "string") {
    throw new HealthRequestError("Backend request failed", "http");
  }

  return data;
}
