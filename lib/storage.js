import { supabase } from './supabase';

const BUCKET_NAME = 'examgpt';

// Upload file to Supabase Storage
export async function uploadFile(file, path) {
  try {
    // Supabase upload expects ArrayBuffer, Buffer, Blob, or File
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) throw error;

    // Get public URL for the file
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(path);

    return {
      success: true,
      url: publicUrl,
      path: data.path
    };
  } catch (error) {
    console.error('Error uploading file to Supabase:', error);
    return {
      success: false,
      error: error.message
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
    console.error('Error deleting file from Supabase:', error);
    return {
      success: false,
      error: error.message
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
    console.error('Error getting file URL from Supabase:', error);
    return {
      success: false,
      error: error.message
    };
  }
}
