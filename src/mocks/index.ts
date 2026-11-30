import { statusMock, submitMock } from "./application";
import { configMock } from "./config";

export function getMock(method: string, path: string) {
  if (method === "GET" && path === "/config") return configMock;
  if (method === "POST" && path === "/application/submit") return submitMock;
  if (method === "GET" && path === "/application/status") return statusMock;
  throw new Error(`No mock yet for ${method} ${path}`);
}
