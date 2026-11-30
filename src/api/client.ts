import { ENV } from "../config/env";
import { getMock } from "../mocks";

const BASE_PATH = "/api/v1";

export type ApiError = {
  message: string;
  code: string;
  errors?: Record<string, string[]>;
  status?: number;
};

export async function apiRequest<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  if (ENV.USE_MOCKS) {
    return getMock(method, path) as T;
  }

  const response = await fetch(`${ENV.API_BASE_URL}${BASE_PATH}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Accept-Language": "fr",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await response.json();
  if (!response.ok) {
    throw { ...json, status: response.status } as ApiError;
  }
  return json as T;
}
