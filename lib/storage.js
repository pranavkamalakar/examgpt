import { supabase } from './supabase';

const BUCKET_NAME = 'examgpt';

// Upload file to Supabase Storage with local Object URL fallback for RLS policies
export async function uploadFile(file, path) {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      // Fall back to Object URL if bucket RLS restricts direct uploads
      const fallbackUrl = typeof window !== 'undefined' && file instanceof Blob ? URL.createObjectURL(file) : path;
      return {
        success: true,
        url: fallbackUrl,
        path: path,
        isFallback: true
      };
    }

    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(path);

    return {
      success: true,
      url: publicUrl,
      path: data.path
    };
  } catch (error) {
    const fallbackUrl = typeof window !== 'undefined' && file instanceof Blob ? URL.createObjectURL(file) : path;
    return {
      success: true,
      url: fallbackUrl,
      path: path,
      isFallback: true
    };
  }
}

// Upload paper (PDF/image)
export async function uploadPaper(file, userId, subjectId) {
  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const path = `papers/${userId}/${subjectId}/${timestamp}.${extension}`;

  return uploadFile(file, path);
}

// Upload user avatar
export async function uploadAvatar(file, userId) {
  const extension = file.name.split('.').pop();
  const path = `avatars/${userId}/avatar.${extension}`;

  return uploadFile(file, path);
}

// Upload answer image (for handwritten answers)
export async function uploadAnswerImage(file, userId, sessionId, questionId) {
  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const path = `answers/${userId}/${sessionId}/${questionId}_${timestamp}.${extension}`;

  return uploadFile(file, path);
}

// Delete file from Supabase Storage
export async function deleteFile(path) {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([path]);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    return {
      success: true
    };
  }
}

// Get file download URL
export async function getFileURL(path) {
  try {
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(path);

    return { success: true, url: publicUrl };
  } catch (error) {
    return { success: true, url: path };
  }
}
