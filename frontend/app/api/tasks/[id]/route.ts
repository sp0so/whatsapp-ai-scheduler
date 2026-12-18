import { NextRequest } from "next/server";
import { ok, fail } from "@backend/core/api-response";
import { schedulerService } from "@backend/services/scheduler-service";
import { updateTaskSchema } from "@backend/core/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const json = await request.json();
    const parsed = updateTaskSchema.safeParse(json);
    if (!parsed.success) {
      return fail(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Pembaruan tugas tidak valid",
        400
      );
    }

    const updated = schedulerService.updateTask(id, parsed.data);
    if (!updated) {
      return fail("NOT_FOUND", "Tugas tidak ditemukan", 404);
    }
    return ok(updated, "Tugas diperbarui");
  } catch {
    return fail("INVALID_JSON", "Format body permintaan tidak valid", 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deleted = schedulerService.deleteTask(id);
  if (!deleted) {
    return fail("NOT_FOUND", "Tugas tidak ditemukan", 404);
  }
  return ok({ id }, "Tugas dihapus");
}
