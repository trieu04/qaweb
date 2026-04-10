import type { FastifyInstance } from "fastify";

import { getExchangeRequestsHandler } from "../handlers/get-exchange-requests.js";
import { postExchangeRequestAcceptHandler } from "../handlers/post-exchange-request-accept.js";
import { postExchangeRequestCompleteHandler } from "../handlers/post-exchange-request-complete.js";
import { postExchangeRequestHandler } from "../handlers/post-exchange-request.js";
import { postExchangeRequestRejectHandler } from "../handlers/post-exchange-request-reject.js";

export async function registerExchangeRequestRoutes(app: FastifyInstance) {
  app.post("/api/exchange-requests", postExchangeRequestHandler);
  app.get("/api/exchange-requests", getExchangeRequestsHandler);
  app.post("/api/exchange-requests/:requestId/accept", postExchangeRequestAcceptHandler);
  app.post("/api/exchange-requests/:requestId/reject", postExchangeRequestRejectHandler);
  app.post("/api/exchange-requests/:requestId/complete", postExchangeRequestCompleteHandler);
}
