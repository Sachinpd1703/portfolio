// src/lib/uploadClient.ts
export interface UploadedFileResult {
  publicUrl: string;
  storageKey: string;
}

export async function uploadFileToStorage(
  file: File,
  folder: "resumes" | "media",
): Promise<UploadedFileResult> {
  const prepRes = await fetch("/api/admin/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      folder,
    }),
  });

  const prepData = (await prepRes.json()) as {
    signedUrl?: string;
    path?: string;
    publicUrl?: string;
    error?: string;
  };

  if (!prepRes.ok || !prepData.signedUrl || !prepData.path || !prepData.publicUrl) {
    throw new Error(prepData.error || "Failed to get upload URL.");
  }

  const uploadRes = await fetch(prepData.signedUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
    },
    body: file,
  });

  if (!uploadRes.ok) {
    throw new Error(`Storage upload failed (${uploadRes.status}).`);
  }

  return {
    publicUrl: prepData.publicUrl,
    storageKey: prepData.path,
  };
}
