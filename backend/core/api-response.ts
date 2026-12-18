import { NextResponse } from "next/server";
import type { ApiResponse } from "../types";

export function ok<T>(data: T, message = "Operation completed successfully", status = 200) {
  const body: ApiResponse<T> = {
    success: true,
    data,
    message,
    error: null,
  };
  return NextResponse.json(body, { status });
}

export function fail(code: string, message: string, status = 400, details?: string) {
  const body: ApiResponse<null> = {
    success: false,
    data: null,
    message,
    error: { code, details },
  };
  return NextResponse.json(body, { status });
}
