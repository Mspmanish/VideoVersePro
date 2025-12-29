import { serverClient } from "../../../api/client";

export async function createReport(payload) {
  const res = await serverClient.post("/reports", { ...payload, createdAt: new Date().toISOString() });
  return res.data;
}
