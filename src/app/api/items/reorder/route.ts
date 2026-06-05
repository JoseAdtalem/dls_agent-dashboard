import {
  jsonResponse,
  optionsResponse,
  unauthorizedResponse,
  verifyAdmin
} from "@/lib/apiHelpers";
import { reorderItems } from "@/lib/dbItems";
import { reorderSchema } from "@/lib/itemSchema";

export async function OPTIONS(request: Request) {
  return optionsResponse(request);
}

export async function PUT(request: Request) {
  if (!verifyAdmin(request)) {
    return unauthorizedResponse(request);
  }

  try {
    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(request, { error: parsed.error.flatten() }, 400);
    }

    await reorderItems(
      parsed.data.map((entry) => ({ id: entry.id, sortOrder: entry.sortOrder }))
    );
    return jsonResponse(request, { ok: true });
  } catch (error) {
    console.error("PUT /api/items/reorder", error);
    return jsonResponse(request, { error: "Failed to reorder items" }, 500);
  }
}
