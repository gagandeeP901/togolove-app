import { ENV } from "../config/env";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Contract §7: POST /application/photos (multipart: slot, photo)
export async function uploadPhoto(slot: number, uri: string) {
  if (ENV.USE_MOCKS) {
    await wait(600);
    return { data: { slot, url: uri } };
  }
  throw new Error("Real upload will be connected with the staging API.");
}

// Contract §7: DELETE /application/photos/{slot}
export async function deletePhoto(slot: number) {
  if (ENV.USE_MOCKS) {
    await wait(300);
    return { data: { slot } };
  }
  throw new Error("Real delete will be connected with the staging API.");
}
