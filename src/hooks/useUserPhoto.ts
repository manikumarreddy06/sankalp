import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert } from 'react-native';

const PHOTO_PATH = (FileSystem.documentDirectory ?? '') + 'user_profile.jpg';

export default function useUserPhoto() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const info = await FileSystem.getInfoAsync(PHOTO_PATH);
        if (info.exists) {
          setPhotoUri(PHOTO_PATH + '?v=' + Date.now());
        }
      } catch {
        // no photo saved
      }
    })();
  }, []);

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('అనుమతి అవసరం', 'గ్యాలరీ అనుమతి కావాలి');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      try {
        setPhotoUri(null);
        await FileSystem.deleteAsync(PHOTO_PATH, { idempotent: true });
        await FileSystem.copyAsync({ from: uri, to: PHOTO_PATH });
        setTimeout(() => setPhotoUri(PHOTO_PATH + '?v=' + Date.now()), 100);
      } catch (error) {
        Alert.alert('Error', String(error));
      }
    }
  };

  return { photoUri, pickPhoto };
}