import AsyncStorage from "@react-native-async-storage/async-storage";

export const setItem = async (key, value) =>
  AsyncStorage.setItem(key, JSON.stringify(value));

export const getItem = async (key) => {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
};

export const removeItem = async (key) => AsyncStorage.removeItem(key);

export const mergeItem = async (key, value) => {
  const prev = (await getItem(key)) || {};
  const next = { ...prev, ...value };
  await setItem(key, next);
  return next;
};
