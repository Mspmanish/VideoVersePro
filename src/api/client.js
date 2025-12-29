import axios from "axios";
import { getItem } from "../storage/storage";
import { STORAGE_KEYS } from "../storage/keys";

// ✅ Change SERVER_BASE_URL based on device/emulator
export const SERVER_BASE_URL = "http://10.0.2.2:3001"; // Android emulator
// export const SERVER_BASE_URL = "http://localhost:3001"; // iOS simulator
// export const SERVER_BASE_URL = "http://YOUR_LAN_IP:3001"; // real device

export const serverClient = axios.create({
  baseURL: SERVER_BASE_URL,
  timeout: 12000
});

serverClient.interceptors.request.use(async (config) => {
  const token = await getItem(STORAGE_KEYS.TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const catalogClient = axios.create({
  baseURL: "https://gist.githubusercontent.com",
  timeout: 12000
});
