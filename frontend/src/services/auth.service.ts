import { apiFetch } from "@/lib/api";
import { AuthUser } from "@/store/auth";

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export async function registerUser(payload: {
  email: string;
  full_name: string;
  password: string;
}): Promise<AuthTokenResponse> {
  return apiFetch<AuthTokenResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthTokenResponse> {
  return apiFetch<AuthTokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  return apiFetch<AuthUser>("/auth/me", {
    cache: "no-store",
  });
}
