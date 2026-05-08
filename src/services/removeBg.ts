import * as FileSystem from 'expo-file-system/legacy';

const API_KEY = process.env.EXPO_PUBLIC_REMOVE_BG_API_KEY ?? '';

async function copyToDocuments(uri: string): Promise<string> {
  const fileName = `drink_${Date.now()}.jpg`;
  const dest = `${FileSystem.documentDirectory}${fileName}`;
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

export async function processImage(imageUri: string): Promise<string> {
  if (!API_KEY) {
    try {
      return await copyToDocuments(imageUri);
    } catch (err) {
      console.warn('copyToDocuments failed, using original URI:', err);
      return imageUri;
    }
  }

  try {
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const formData = new FormData();
    formData.append('image_file_b64', base64);
    formData.append('size', 'auto');

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: { 'X-Api-Key': API_KEY },
      body: formData,
    });

    if (!response.ok) {
      console.warn('remove.bg error:', response.status);
      return await copyToDocuments(imageUri);
    }

    const blob = await response.blob();

    const base64Result = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        resolve(dataUrl.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    const outputUri = `${FileSystem.documentDirectory}sticker_${Date.now()}.png`;
    await FileSystem.writeAsStringAsync(outputUri, base64Result, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return outputUri;
  } catch (err) {
    console.warn('Background removal failed:', err);
    try {
      return await copyToDocuments(imageUri);
    } catch {
      return imageUri;
    }
  }
}
