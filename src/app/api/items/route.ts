import {
  corsHeaders,
  jsonResponse,
  optionsResponse,
  unauthorizedResponse,
  verifyAdmin
} from "@/lib/apiHelpers";
import { createItem, listItems } from "@/lib/dbItems";
import { portfolioItemSchema } from "@/lib/itemSchema";

export async function OPTIONS(request: Request) {
  return optionsResponse(request);
}

export async function GET(request: Request) {
  try {
    const items = await listItems();
    return jsonResponse(request, items);
  } catch (error) {
    console.error("GET /api/items", error);
    const detail = error instanceof Error ? error.message : "Failed to load items";
    const message =
      process.env.NODE_ENV === "development"
        ? detail
        : "Failed to load items";
    return jsonResponse(request, { error: message }, 500);
  }
}

export async function POST(request: Request) {
  if (!verifyAdmin(request)) {
    return unauthorizedResponse(request);
  }

  try {
    const body = await request.json();
    const parsed = portfolioItemSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(request, { error: parsed.error.flatten() }, 400);
    }

    const item = await createItem(parsed.data);
    return jsonResponse(request, item, 201);
  } catch (error) {
    console.error("POST /api/items", error);
    const message = error instanceof Error ? error.message : "Failed to create item";
    if (message.includes("duplicate key") || message.includes("unique")) {
      return jsonResponse(request, { error: "Item with this ID already exists" }, 409);
    }
    return jsonResponse(request, { error: "Failed to create item" }, 500);
  }
}
