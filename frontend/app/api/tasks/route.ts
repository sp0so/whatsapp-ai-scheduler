import { NextRequest } from "next/server";
import { ok, fail } from "@backend/core/api-response";
import { schedulerService } from "@backend/services/scheduler-service";
import { createTaskSchema } from "@backend/core/validation";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tasks = schedulerService.listTasks({
    status: searchParams.get("status") ?? undefined,
    priority: searchParams.get("priority") ?? undefined,
  });
  return ok(tasks);
}

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = createTaskSchema.safeParse(json);
    if (!parsed.success) {
      return fail(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Data tugas tidak valid",
        400
      );
    }

    const task = schedulerService.createTask({
      ...parsed.data,
      description: parsed.data.description ?? null,
      due_at: parsed.data.due_at ?? null,
    });
    return ok(task, "Tugas berhasil dibuat", 201);
  } catch {
    return fail("INVALID_JSON", "Format body permintaan tidak valid", 400);
  }
}
