import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "@/lib/api";
import { buildOptimisticListingSummary, createMyListing, getListingSuggestions, getMyListings } from "@/lib/api/listings";
import type {
  BookCoverSuggestion,
  CreatePostedListingInput,
  ListingManagementState,
  ListingSuggestionsResponse,
  ListingVisibilityLabel,
  MyListingsStatusFilter,
  PostedBookListingSummary,
} from "@/lib/types";

const defaultListingState: ListingManagementState = {
  items: [],
  filter: "all",
  status: "loading",
  errorMessage: null,
};

function mergeListings(primary: PostedBookListingSummary[], secondary: PostedBookListingSummary[]) {
  const seen = new Set<string>();

  return [...primary, ...secondary].filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);
    return true;
  });
}

function filterListings(items: PostedBookListingSummary[], filter: MyListingsStatusFilter) {
  if (filter === "all") {
    return items;
  }

  return items.filter((item) => item.availabilityStatus === filter);
}

function sortListings(items: PostedBookListingSummary[]) {
  return [...items].sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime());
}

export interface CreateListingDraft {
  title: string;
  author: string;
  genre: string;
  description: string;
  selectedSuggestionId?: string;
  selectedCoverImageUrl?: string | null;
  photoImageUrls: string[];
  visibilityLabel: ListingVisibilityLabel;
}

export interface SaveListingResult {
  mode: "server" | "session_fallback";
}

export function useListingsController(initialFilter: MyListingsStatusFilter = "all") {
  const [listingState, setListingState] = useState<ListingManagementState>({
    ...defaultListingState,
    filter: initialFilter,
  });
  const [serverItems, setServerItems] = useState<PostedBookListingSummary[]>([]);
  const [localOnlyItems, setLocalOnlyItems] = useState<PostedBookListingSummary[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const refreshListings = useCallback(async (nextFilter: MyListingsStatusFilter, options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setListingState((current) => ({ ...current, filter: nextFilter, status: "loading", errorMessage: null }));
    }

    try {
      const response = await getMyListings(nextFilter);

      setServerItems(response.items);
      setListingState((current) => ({
        ...current,
        filter: nextFilter,
        items: response.items,
        status: "ready",
        errorMessage: null,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Không thể tải danh sách sách đã đăng.";

      setListingState((current) => ({
        ...current,
        filter: nextFilter,
        items: options?.silent ? current.items : [],
        status: "error",
        errorMessage: message,
      }));
    }
  }, []);

  useEffect(() => {
    void refreshListings(initialFilter);
  }, [initialFilter, refreshListings]);

  const visibleItems = useMemo(
    () => sortListings(filterListings(mergeListings(localOnlyItems, serverItems), listingState.filter)),
    [listingState.filter, localOnlyItems, serverItems]
  );

  async function requestSuggestions(title: string) {
    return getListingSuggestions(title);
  }

  async function saveListing(draft: CreateListingDraft): Promise<SaveListingResult> {
    const temporaryId = `local-listing-${Date.now()}`;
    const optimisticItem = buildOptimisticListingSummary(
      {
        title: draft.title,
        selectedCoverImageUrl: draft.selectedCoverImageUrl,
        visibilityLabel: draft.visibilityLabel,
      },
      temporaryId
    );

    const payload: CreatePostedListingInput = {
      title: draft.title,
      selectedSuggestionId: draft.selectedSuggestionId,
      selectedCoverImageUrl: draft.selectedCoverImageUrl,
      photoImageUrls: draft.photoImageUrls,
      visibilityLabel: draft.visibilityLabel,
      description: draft.description,
      author: draft.author,
      genre: draft.genre,
    };

    setIsSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    setLocalOnlyItems((current) => sortListings([optimisticItem, ...current.filter((item) => item.id !== temporaryId)]));

    try {
      const result = await createMyListing(payload);

      setLocalOnlyItems((current) => current.filter((item) => item.id !== temporaryId));
      setServerItems((current) => sortListings(mergeListings([result], current)));
      setListingState((current) => ({ ...current, status: "ready", errorMessage: null }));
      setSaveMessage("Đã lưu tin mới và làm mới danh sách của bạn.");
      void refreshListings(listingState.filter, { silent: true });

      return { mode: "server" };
    } catch (error) {
      if (error instanceof ApiError && error.code === "NOT_IMPLEMENTED") {
        setSaveMessage("API tạo tin vẫn đang hoàn thiện, nên Bookflow đang giữ tin này tạm thời trong phiên làm việc hiện tại để bạn tiếp tục kiểm tra giao diện.");
        return { mode: "session_fallback" };
      }

      setLocalOnlyItems((current) => current.filter((item) => item.id !== temporaryId));
      setSaveError(error instanceof Error ? error.message : "Không thể lưu tin sách lúc này.");
      throw error;
    } finally {
      setIsSaving(false);
    }
  }

  function updateFilter(nextFilter: MyListingsStatusFilter) {
    void refreshListings(nextFilter);
  }

  function clearSaveFeedback() {
    setSaveError(null);
    setSaveMessage(null);
  }

  return {
    listingState: {
      ...listingState,
      items: visibleItems,
    },
    localOnlyIds: localOnlyItems.map((item) => item.id),
    requestSuggestions,
    saveListing,
    isSaving,
    saveError,
    saveMessage,
    clearSaveFeedback,
    refreshListings,
    updateFilter,
  };
}

export type { BookCoverSuggestion, ListingSuggestionsResponse };
