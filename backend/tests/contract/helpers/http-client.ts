type TestPayload = string | Record<string, unknown> | Buffer;

import { createApp } from "../../../src/app/create-app.js";

export async function injectJson(options: {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string;
  payload?: TestPayload;
  headers?: Record<string, string>;
}) {
  const app = createApp();
  const injectOptions: {
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    url: string;
    payload?: TestPayload;
    headers?: Record<string, string>;
  } = {
    method: options.method,
    url: options.url,
  };

  if (options.payload !== undefined) {
    injectOptions.payload = options.payload;
  }

  if (options.headers !== undefined) {
    injectOptions.headers = options.headers;
  }

  const response = await app.inject(injectOptions);

  await app.close();

  return response;
}
