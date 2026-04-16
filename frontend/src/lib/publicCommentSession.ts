import type { CommentVisibilityStatus, PublicComment, PublicSurfaceType } from "@/lib/types";

const STORAGE_KEY = "bookflow-public-comments";
const UPDATE_EVENT = "bookflow-public-comments-updated";

function canUseBrowserStorage() {
  return typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";
}

function sortComments(items: PublicComment[]) {
  return [...items].sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime());
}

function emitCommentsUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }
}

export function readStoredPublicComments() {
  if (!canUseBrowserStorage()) {
    return [] as PublicComment[];
  }

  const storedValue = window.sessionStorage.getItem(STORAGE_KEY);

  if (!storedValue) {
    return [] as PublicComment[];
  }

  try {
    const parsedValue = JSON.parse(storedValue) as PublicComment[];
    return Array.isArray(parsedValue) ? sortComments(parsedValue) : [];
  } catch {
    return [] as PublicComment[];
  }
}

function writeStoredPublicComments(items: PublicComment[]) {
  if (!canUseBrowserStorage()) {
    return;
  }

  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sortComments(items)));
  emitCommentsUpdate();
}

export function clearStoredPublicComments() {
  if (!canUseBrowserStorage()) {
    return;
  }

  window.sessionStorage.removeItem(STORAGE_KEY);
  emitCommentsUpdate();
}

export function upsertStoredPublicComment(comment: PublicComment) {
  const nextItems = readStoredPublicComments();
  const existingIndex = nextItems.findIndex((item) => item.id === comment.id);

  if (existingIndex >= 0) {
    nextItems.splice(existingIndex, 1, comment);
  } else {
    nextItems.unshift(comment);
  }

  writeStoredPublicComments(nextItems);
}

export function updateStoredPublicCommentStatus(
  commentId: string,
  visibilityStatus: CommentVisibilityStatus,
  options?: { message?: string; updatedAt?: string }
) {
  const nextItems = readStoredPublicComments().map((item) =>
    item.id === commentId
      ? {
          ...item,
          visibilityStatus,
          updatedAt: options?.updatedAt ?? new Date().toISOString(),
          message: options?.message ?? item.message,
        }
      : item
  );

  writeStoredPublicComments(nextItems);
}

export function getSurfaceComments(surfaceType: PublicSurfaceType, surfaceId: string) {
  return readStoredPublicComments().filter((item) => item.surfaceType === surfaceType && item.surfaceId === surfaceId);
}

export function mergeSurfaceComments(baseComments: PublicComment[], surfaceType: PublicSurfaceType, surfaceId: string) {
  const seen = new Set<string>();

  return sortComments([...getSurfaceComments(surfaceType, surfaceId), ...baseComments]).filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);
    return true;
  });
}

export function subscribeToStoredPublicComments(callback: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  window.addEventListener(UPDATE_EVENT, callback);

  return () => {
    window.removeEventListener(UPDATE_EVENT, callback);
  };
}
