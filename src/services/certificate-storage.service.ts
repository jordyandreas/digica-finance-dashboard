import { supabase } from "@/lib/supabase";

const BUCKET = "lms-certificates";
const SIGNED_URL_TTL_SECONDS = 60 * 10;

export function buildCertificateStoragePath(params: {
  userId: string;
  courseId: string;
  completionId: string;
}): string {
  return `${params.userId}/${params.courseId}/${params.completionId}.pdf`;
}

function assertPdfFile(file: File): Error | null {
  const isPdfMime =
    file.type === "application/pdf" || file.type === "application/x-pdf";
  const isPdfName = file.name.toLowerCase().endsWith(".pdf");
  if (!isPdfMime && !isPdfName) {
    return new Error("Only PDF files are allowed.");
  }
  if (file.size > 10 * 1024 * 1024) {
    return new Error("PDF must be 10MB or smaller.");
  }
  return null;
}

export async function uploadCertificatePdf(
  path: string,
  file: File,
): Promise<{ path: string | null; error: Error | null }> {
  const validationError = assertPdfFile(file);
  if (validationError) {
    return { path: null, error: validationError };
  }

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: true,
    contentType: "application/pdf",
  });

  if (error) {
    return { path: null, error: new Error(error.message) };
  }

  return { path, error: null };
}

export async function createCertificateSignedUrl(
  path: string,
): Promise<{ url: string | null; error: Error | null }> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) {
    return { url: null, error: new Error(error.message) };
  }

  return { url: data.signedUrl, error: null };
}
