import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  status?: number;
  payload?: ApiErrorPayload;
  /** True when the browser gave up waiting; there is no status in that case. */
  isTimeout: boolean;

  constructor(
    message: string,
    status?: number,
    payload?: ApiErrorPayload,
    isTimeout = false,
  ) {
    super(message);
    this.isTimeout = isTimeout;
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "/api",
  timeout: 15_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status;
    const payload = error.response?.data;
    const message =
      payload?.message ??
      error.message ??
      "An unexpected error occurred. Please try again.";

    const isTimeout = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";

    return Promise.reject(new ApiError(message, status, payload, isTimeout));
  },
);

export async function apiGet<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.get<T>(url, config);
  return response.data;
}

export async function apiPost<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.post<T>(url, body, config);
  return response.data;
}
