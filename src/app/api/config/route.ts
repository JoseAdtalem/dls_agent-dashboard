import { jsonResponse, optionsResponse } from "@/lib/apiHelpers";
import { getLocalItemsPath } from "@/lib/localItemsStore";
import { isAdminKeyRequired, isLocalFileStorage } from "@/lib/storageMode";

export async function OPTIONS(request: Request) {
  return optionsResponse(request);
}

export async function GET(request: Request) {
  const local = isLocalFileStorage();
  return jsonResponse(request, {
    storage: local ? "local" : "neon",
    adminKeyRequired: isAdminKeyRequired(),
    localFile: local ? getLocalItemsPath() : null
  });
}
