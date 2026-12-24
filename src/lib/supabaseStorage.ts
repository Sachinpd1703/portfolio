// src/lib/supabaseStorage.ts
const DEFAULT_BUCKET = "portfolio-bucket";

function getStorageConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.",
    );
  }

  return { supabaseUrl, serviceRoleKey, bucket };
}

function encodeStoragePath(storagePath: string): string {
  return storagePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export async function createSignedMediaUploadUrl(storagePath: string) {
  const { supabaseUrl, serviceRoleKey, bucket } = getStorageConfig();
  const encodedBucket = encodeURIComponent(bucket);
  const encodedPath = encodeStoragePath(storagePath);

  // Use Supabase Storage REST API directly to avoid Realtime WebSocket checks on Node.js 20.
  const res = await fetch(
    `${supabaseUrl}/storage/v1/object/upload/sign/${encodedBucket}/${encodedPath}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    },
  );

  const payload = (await res.json().catch(() => ({}))) as {
    url?: string;
    token?: string;
    message?: string;
    error?: string;
  };

  if (!res.ok || !payload.url) {
    const detail =
      payload.message ||
      payload.error ||
      `Supabase Storage returned HTTP ${res.status}.`;
    throw new Error(detail);
  }

  const signedUrl = payload.url.startsWith("http")
    ? payload.url
    : `${supabaseUrl}/storage/v1${payload.url.startsWith("/") ? "" : "/"}${payload.url}`;

  const token =
    payload.token ?? new URL(signedUrl).searchParams.get("token") ?? "";
  const publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodedBucket}/${encodedPath}`;

  return {
    signedUrl,
    token,
    path: storagePath,
    publicUrl,
  };
}

export async function deleteStorageObject(storageKey: string) {
  if (!storageKey) return;
  const { supabaseUrl, serviceRoleKey, bucket } = getStorageConfig();
  const encodedBucket = encodeURIComponent(bucket);

  const res = await fetch(
    `${supabaseUrl}/storage/v1/object/${encodedBucket}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prefixes: [storageKey] }),
    },
  );

  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as {
      message?: string;
      error?: string;
    };
    throw new Error(
      payload.message ||
        payload.error ||
        `Failed to delete storage object (HTTP ${res.status}).`,
    );
  }
}
