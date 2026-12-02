import { supabase } from "./supabase";

function base64ToUint8Array(base64: string): Uint8Array {
  const clean = base64.replace(/^data:[^;]+;base64,/, "").replace(/\s/g, "");
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const len = clean.length;
  let bufferLength = (len * 3) / 4;
  if (clean[len - 1] === "=") bufferLength--;
  if (clean[len - 2] === "=") bufferLength--;

  const bytes = new Uint8Array(bufferLength);
  let p = 0;

  for (let i = 0; i < len; i += 4) {
    const e1 = chars.indexOf(clean[i]);
    const e2 = chars.indexOf(clean[i + 1]);
    const e3 = chars.indexOf(clean[i + 2]);
    const e4 = chars.indexOf(clean[i + 3]);

    bytes[p++] = (e1 << 2) | (e2 >> 4);
    if (e3 !== -1 && clean[i + 2] !== "=") {
      bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    }
    if (e4 !== -1 && clean[i + 3] !== "=") {
      bytes[p++] = ((e3 & 3) << 6) | e4;
    }
  }
  return bytes;
}

/**
 * Uploads an image (from expo-image-picker) to the shared
 * Supabase Storage bucket `field-evidence` and returns its public URL.
 */
export async function uploadEvidencePhoto(
  uri: string,
  folder:
    | "field-visits"
    | "inspections"
    | "qc-evidence"
    | "dispatch-proofs"
    | "org-evidence",
  employeeId: string,
  base64?: string | null
): Promise<string> {
  const bucket =
    folder === "qc-evidence" || folder === "dispatch-proofs"
      ? "company-evidence"
      : folder === "org-evidence"
      ? "org-evidence"
      : "field-evidence";
  const ext = uri.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const contentType = `image/${safeExt === "jpg" ? "jpeg" : safeExt}`;
  const filePath = `${folder}/${employeeId}/${Date.now()}-${Math.floor(
    Math.random() * 10000
  )}.${safeExt}`;

  let uploadBody: Uint8Array | FormData;

  if (base64) {
    const bytes = base64ToUint8Array(base64);
    if (bytes.byteLength < 100) {
      throw new Error("Captured image data is empty. Please try selecting the photo again.");
    }
    uploadBody = bytes;
  } else {
    const formData = new FormData();
    formData.append("file", {
      uri,
      name: `evidence.${safeExt}`,
      type: contentType,
    } as unknown as Blob);
    uploadBody = formData;
  }

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, uploadBody, {
      contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Photo upload failed: ${error.message}`);
  }

  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath);

  return data.publicUrl;
}
