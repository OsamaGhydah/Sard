import { launchCamera, launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';
import { UploadedFile } from '../types';

const toFile = (res: ImagePickerResponse): UploadedFile | undefined => {
  const asset = res.assets?.[0];
  if (!asset?.uri) return undefined;
  return { uri: asset.uri, name: asset.fileName ?? 'photo.jpg' };
};

export const pickFromCamera = async () =>
  toFile(await launchCamera({ mediaType: 'photo', quality: 0.7, saveToPhotos: false }));

export const pickFromLibrary = async () =>
  toFile(await launchImageLibrary({ mediaType: 'photo', quality: 0.7, selectionLimit: 1 }));
