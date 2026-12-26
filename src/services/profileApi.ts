
import { supabase } from '@/services/supabase';

const AVATAR_BUCKET = 'avatars';

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  const cleanBase64 = base64.replace(/[^A-Za-z0-9+/]/g, '');
  const bytes = new Uint8Array(
    Math.floor((cleanBase64.length * 3) / 4),
  );

  let byteIndex = 0;

  for (let i = 0; i < cleanBase64.length; i += 4) {
    const encoded1 = characters.indexOf(cleanBase64[i]);
    const encoded2 = characters.indexOf(cleanBase64[i + 1]);
    const encoded3 =
      i + 2 < cleanBase64.length
        ? characters.indexOf(cleanBase64[i + 2])
        : 0;
    const encoded4 =
      i + 3 < cleanBase64.length
        ? characters.indexOf(cleanBase64[i + 3])
        : 0;

    bytes[byteIndex++] =
      (encoded1 << 2) | (encoded2 >> 4);

    if (i + 2 < cleanBase64.length) {
      bytes[byteIndex++] =
        ((encoded2 & 15) << 4) | (encoded3 >> 2);
    }

    if (i + 3 < cleanBase64.length) {
      bytes[byteIndex++] =
        ((encoded3 & 3) << 6) | encoded4;
    }
  }

  return bytes.slice(0, byteIndex).buffer;
}

export async function uploadProfileAvatar(
  userId: string,
  base64: string,
  mimeType?: string | null,
): Promise<string> {
  if (!userId) {
    throw new Error('You must be logged in.');
  }

  if (!base64) {
    throw new Error('The selected photo could not be read.');
  }

  const contentType = mimeType || 'image/jpeg';

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
    throw new Error('Please select a JPEG, PNG, or WebP image.');
  }

  const fileData = base64ToArrayBuffer(base64);

  if (fileData.byteLength === 0) {
    throw new Error('The selected photo is empty.');
  }

  const filePath = `${userId}/avatar`;

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(filePath, fileData, {
      contentType,
      upsert: true,
      cacheControl: '3600',
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage
    .from(AVATAR_BUCKET)
    .getPublicUrl(filePath);

  const avatarUrl = data.publicUrl;

  const { error: updateError } = await supabase.auth.updateUser({
    data: {
      avatar_url: avatarUrl,
    },
  });

  if (updateError) {
    throw updateError;
  }

  return avatarUrl;
}

export async function removeProfileAvatar(
  userId: string,
): Promise<void> {
  if (!userId) {
    throw new Error('You must be logged in.');
  }

  const { error: updateError } = await supabase.auth.updateUser({
    data: {
      avatar_url: null,
    },
  });

  if (updateError) {
    throw updateError;
  }

  const { error: removeError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .remove([`${userId}/avatar`]);

  if (removeError) {
    throw removeError;
  }
}
