import {
  jsonResponse,
  optionsResponse,
  unauthorizedResponse,
  verifyAdmin
} from "@/lib/apiHelpers";
import { deleteItem, updateItem } from "@/lib/dbItems";
import { portfolioItemSchema } from "@/lib/itemSchema";

type RouteContext = { params: Promise<{ id: string }> };

export async function OPTIONS(request: Request) {
  return optionsResponse(request);
}

export async function PUT(request: Request, context: RouteContext) {
  if (!verifyAdmin(request)) {
    return unauthorizedResponse(request);
  }

  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = portfolioItemSchema.safeParse({ ...body, id });
    if (!parsed.success) {
      return jsonResponse(request, { error: parsed.error.flatten() }, 400);
    }

    const item = await updateItem(id, parsed.data);
    if (!item) {
      return jsonResponse(request, { error: "Item not found" }, 404);
    }
    return jsonResponse(request, item);
  } catch (error) {
    console.error(`PUT /api/items/${id}`, error);
    return jsonResponse(request, { error: "Failed to update item" }, 500);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!verifyAdmin(request)) {
    return unauthorizedResponse(request);
  }

  const { id } = await context.params;

  try {
    const removed = await deleteItem(id);
    if (!removed) {
      return jsonResponse(request, { error: "Item not found" }, 404);
    }
    return jsonResponse(request, { ok: true });
  } catch (error) {
    console.error(`DELETE /api/items/${id}`, error);
    return jsonResponse(request, { error: "Failed to delete item" }, 500);
  }
}
