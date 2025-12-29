import { Alert, PermissionsAndroid, Platform } from "react-native";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";

const pickerOptions = {
  mediaType: "photo",
  quality: 0.8,
  selectionLimit: 1,
};

async function requestCameraAndroid() {
  if (Platform.OS !== "android") return true;

  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CAMERA,
    {
      title: "Camera Permission",
      message: "We need camera access to set your profile photo",
      buttonPositive: "OK",
      buttonNegative: "Cancel",
    }
  );

  return granted === PermissionsAndroid.RESULTS.GRANTED;
}

function extractUri(res) {
  const uri = res?.assets?.[0]?.uri;
  return uri || "";
}

export async function pickFromGallery(setUri) {
  const res = await launchImageLibrary(pickerOptions);
  if (res?.didCancel) return;
  if (res?.errorCode) {
    Alert.alert("Gallery Error", res.errorMessage || "Unable to open gallery");
    return;
  }
  const uri = extractUri(res);
  if (uri) setUri(uri);
}

export async function pickFromCamera(setUri) {
  const ok = await requestCameraAndroid();
  if (!ok) {
    Alert.alert("Permission needed", "Camera permission denied.");
    return;
  }

  const res = await launchCamera(pickerOptions);
  if (res?.didCancel) return;
  if (res?.errorCode) {
    Alert.alert("Camera Error", res.errorMessage || "Unable to open camera");
    return;
  }
  const uri = extractUri(res);
  if (uri) setUri(uri);
}
