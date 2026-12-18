import { NextRequest } from "next/server";
import { ok, fail } from "@backend/core/api-response";
import { schedulerService } from "@backend/services/scheduler-service";
import { createEventSchema } from "@backend/core/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const events = schedulerService.listEvents({
    status: searchParams.get("status") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });
  return ok(events);
}

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = createEventSchema.safeParse(json);
    if (!parsed.success) {
      return fail(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Data jadwal tidak valid",
        400
      );
    }

    const result = schedulerService.createEvent({
      ...parsed.data,
      description: parsed.data.description ?? null,
      location: parsed.data.location ?? null,
    });

    return ok(result, "Jadwal berhasil dibuat", 201);
  } catch {
    return fail("INVALID_JSON", "Format body permintaan tidak valid", 400);
  }
}
