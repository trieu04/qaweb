import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";

import { parseWithSchema, vietnameseTextSchema } from "../../lib/validation.js";
import { createPostedListing } from "../../modules/listings/create-posted-listing-service.js";
import { generateCoverSuggestions } from "../../modules/listings/generate-cover-suggestions-service.js";
import { getPublicListingDetail } from "../../modules/listings/get-public-listing-detail-service.js";
import { listMyListings } from "../../modules/listings/list-my-listings-service.js";
import { listPublicListings } from "../../modules/listings/list-public-listings-service.js";

const myListingsQuerySchema = z.object({
  status: z.enum(["draft", "active", "paused", "exchanged", "archived"]).optional(),
});

const publicListingsQuerySchema = z.object({
  query: z.string().optional(),
  genre: z.string().optional(),
  condition: z.string().optional(),
  sort: z.enum(["default", "distance"]).optional(),
});

const suggestionsBodySchema = z.object({
  title: vietnameseTextSchema.max(200, "Tên sách không được vượt quá 200 ký tự."),
});

const createListingBodySchema = z.object({
  title: vietnameseTextSchema.max(200, "Tên sách không được vượt quá 200 ký tự."),
  selectedSuggestionId: z.string().trim().min(1).optional(),
  selectedCoverImageUrl: z.string().trim().url("Ảnh bìa đã chọn không hợp lệ.").optional(),
  photoImageUrls: z.array(z.string().trim().url("Ảnh chụp sách không hợp lệ.")).optional(),
  visibilityLabel: z.enum(["public", "restricted_18_plus"]).optional(),
  author: z.string().trim().optional(),
  genre: z.string().trim().optional(),
  condition: z.string().trim().optional(),
  description: z.string().trim().optional(),
  photoGuidanceShownAt: z.string().datetime({ offset: true, message: "Thời điểm hiển thị hướng dẫn ảnh không hợp lệ." }).optional(),
});

export async function getMyListingsHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = parseWithSchema(myListingsQuerySchema, request.query);

  return reply.send(listMyListings({
    actorId: request.actorId,
    status: query.status,
  }));
}

export async function postListingSuggestionsHandler(request: FastifyRequest, reply: FastifyReply) {
  const body = parseWithSchema(suggestionsBodySchema, request.body);

  return reply.send(generateCoverSuggestions({ title: body.title }));
}

export async function postCreateListingHandler(request: FastifyRequest, reply: FastifyReply) {
  const body = parseWithSchema(createListingBodySchema, request.body);

  return reply.status(201).send(createPostedListing({
    actorId: request.actorId,
    payload: body,
  }));
}

export async function getPublicListingsHandler(request: FastifyRequest, reply: FastifyReply) {
  const query = parseWithSchema(publicListingsQuerySchema, request.query);
  const input: {
    actorId: string | null;
    query?: string;
    genre?: string;
    condition?: string;
    sort?: "default" | "distance";
  } = {
    actorId: request.actorId,
  };

  if (query.query !== undefined) {
    input.query = query.query;
  }

  if (query.genre !== undefined) {
    input.genre = query.genre;
  }

  if (query.condition !== undefined) {
    input.condition = query.condition;
  }

  if (query.sort !== undefined) {
    input.sort = query.sort;
  }

  return reply.send(listPublicListings(input));
}

export async function getPublicListingDetailHandler(
  request: FastifyRequest<{ Params: { listingId: string } }>,
  reply: FastifyReply
) {
  return reply.send(getPublicListingDetail({
    actorId: request.actorId,
    listingId: request.params.listingId,
  }));
}
