import { supabase } from "./supabase";

/**
 * Uploads a local image URI (from expo-image-picker) to the shared
 * Supabase Storage bucket `field-evidence` and returns its public URL.
 */
export async function uploadEvidencePhoto(
  uri: string,
  folder: "field-visits" | "inspections",
  employeeId: string
): Promise<string> {
  const ext = uri.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const filePath = `${folder}/${employeeId}/${Date.now()}-${Math.floor(
    Math.random() * 10000
  )}.${safeExt}`;

  const response = await fetch(uri);
  const arrayBuffer = await response.arrayBuffer();

  const { error } = await supabase.storage
    .from("field-evidence")
    .upload(filePath, arrayBuffer, {
      contentType: `image/${safeExt === "jpg" ? "jpeg" : safeExt}`,
      upsert: false,
    });

  if (error) {
    throw new Error(`Photo upload failed: ${error.message}`);
  }

  const { data } = supabase.storage
    .from("field-evidence")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

