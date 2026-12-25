const API_BASE_URL = "http://localhost/campus_hub/backend";

/** Fired when the backend says the session has ended. */
export const UNAUTHORIZED_EVENT = "campushub:unauthorized";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check that Apache and MySQL are running.", 0);
  }

  // A PHP crash or a wrong URL returns HTML or plain text instead of JSON.
  const data = await response.json().catch(() => null);

  // A 401 from auth/ is a wrong password, not an ended session.
  if (response.status === 401 && !endpoint.startsWith("auth/")) {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }

  if (!response.ok || data === null) {
    throw new ApiError(data?.message || "The server returned an invalid response.", response.status);
  }

  return data as T;
}
