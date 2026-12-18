import { NextRequest } from "next/server";
import { ok, fail } from "@backend/core/api-response";
import { schedulerService } from "@backend/services/scheduler-service";
import { updateProfileSettingsSchema } from "@backend/core/validation";

export async function GET() {
  return ok(schedulerService.getProfile());
}

export async function PATCH(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = updateProfileSettingsSchema.safeParse(json);
    if (!parsed.success) {
      return fail(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message ?? "Pengaturan profil tidak valid",
        400
      );
    }

    const updated = schedulerService.updateProfile(parsed.data);
    return ok(updated, "Pengaturan disimpan");
  } catch {
    return fail("INVALID_JSON", "Format body permintaan tidak valid", 400);
  }
}
