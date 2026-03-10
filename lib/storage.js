import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

// Upload file to Firebase Storage
export async function uploadFile(file, path) {
  try {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    return {
      success: true,
      url: downloadURL,
      path: snapshot.ref.fullPath
    };
  } catch (error) {
    console.error('Error uploading file:', error);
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

// Delete file from Firebase Storage
export async function deleteFile(path) {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);

    return { success: true };
  } catch (error) {
    console.error('Error deleting file:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Get file download URL
export async function getFileURL(path) {
  try {
    const storageRef = ref(storage, path);
    const url = await getDownloadURL(storageRef);

    return { success: true, url };
  } catch (error) {
    console.error('Error getting file URL:', error);
    return {
      success: false,
      error: error.message
    };
  }
}
