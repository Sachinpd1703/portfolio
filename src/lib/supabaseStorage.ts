// src/lib/supabaseStorage.ts
import { createClient } from "@supabase/supabase-js";

const DEFAULT_BUCKET = "portfolio-media";

function getStorageConfig() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.",
    );
  }

  return { supabaseUrl, serviceRoleKey, bucket };
}

function getSupabaseAdminClient() {
  const { supabaseUrl, serviceRoleKey } = getStorageConfig();
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function createSignedMediaUploadUrl(storagePath: string) {
  const { bucket } = getStorageConfig();
  const supabase = getSupabaseAdminClient();

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    throw new Error(
      error?.message || "Failed to create Supabase signed upload URL.",
    );
  }

  const { data: publicData } = supabase.storage
    .from(bucket)
    .getPublicUrl(storagePath);

  return {
    signedUrl: data.signedUrl,
    token: data.token,
    path: data.path,
    publicUrl: publicData.publicUrl,
  };
}

export async function deleteStorageObject(storageKey: string) {
  if (!storageKey) return;
  const { bucket } = getStorageConfig();
  const supabase = getSupabaseAdminClient();

  const { error } = await supabase.storage.from(bucket).remove([storageKey]);
  if (error) {
    throw new Error(error.message || "Failed to delete storage object.");
  }
}
