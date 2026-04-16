import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ListingPhotoGuidance } from "@/components/shared/ListingPhotoGuidance";
import { CoverSuggestionPicker } from "./CoverSuggestionPicker";
import type { BookCoverSuggestion, ListingSuggestionsResponse, ListingVisibilityLabel } from "@/lib/types";
import type { CreateListingDraft, SaveListingResult } from "./useListingsController";

interface CreateListingFlowProps {
  isSaving: boolean;
  saveError?: string | null;
  saveMessage?: string | null;
  onRequestSuggestions: (title: string) => Promise<ListingSuggestionsResponse>;
  onSave: (draft: CreateListingDraft) => Promise<SaveListingResult>;
  onDraftVisibilityChange?: (visibilityLabel: ListingVisibilityLabel) => void;
  onClearFeedback?: () => void;
}

const visibilityOptions: Array<{
  value: ListingVisibilityLabel;
  label: string;
  description: string;
}> = [
  {
    value: "public",
    label: "Công khai trên sàn trao đổi",
    description: "Phù hợp với các đầu sách thông thường có thể hiển thị cho mọi thành viên đủ điều kiện xem listing công khai.",
  },
  {
    value: "restricted_18_plus",
    label: "Gắn nhãn 18+",
    description: "Dùng khi nội dung sách cần giới hạn độ tuổi. Thành viên dưới 18 tuổi sẽ không thấy listing này trên bề mặt công khai.",
  },
];

const defaultPhotoFields = ["https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=1200&q=80"];

interface PhotoField {
  id: string;
  value: string;
}

function createPhotoField(value = ""): PhotoField {
  return {
    id: `photo-field-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    value,
  };
}

function buildDraft(input: {
  title: string;
  author: string;
  genre: string;
  description: string;
  selectedSuggestionId?: string;
  selectedCoverImageUrl?: string | null;
  photoImageUrls: string[];
  visibilityLabel: ListingVisibilityLabel;
}): CreateListingDraft {
  return {
    title: input.title.trim(),
    author: input.author.trim(),
    genre: input.genre.trim(),
    description: input.description.trim(),
    selectedSuggestionId: input.selectedSuggestionId,
    selectedCoverImageUrl: input.selectedCoverImageUrl ?? null,
    photoImageUrls: input.photoImageUrls.map((item) => item.trim()).filter(Boolean),
    visibilityLabel: input.visibilityLabel,
  };
}

export function CreateListingFlow({
  isSaving,
  saveError,
  saveMessage,
  onRequestSuggestions,
  onSave,
  onDraftVisibilityChange,
  onClearFeedback,
}: CreateListingFlowProps) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("");
  const [description, setDescription] = useState("");
  const [visibilityLabel, setVisibilityLabel] = useState<ListingVisibilityLabel>("public");
  const [selectedSuggestion, setSelectedSuggestion] = useState<BookCoverSuggestion | null>(null);
  const [suggestions, setSuggestions] = useState<BookCoverSuggestion[]>([]);
  const [suggestionsStatus, setSuggestionsStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const [photoFields, setPhotoFields] = useState<PhotoField[]>(() => defaultPhotoFields.map((item) => createPhotoField(item)));
  const [photoGuidanceReviewed, setPhotoGuidanceReviewed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    onDraftVisibilityChange?.(visibilityLabel);
  }, [onDraftVisibilityChange, visibilityLabel]);

  const hasSuggestions = suggestions.length > 0;

  const stepSummary = useMemo(() => {
    const photoCount = photoFields.map((item) => item.value.trim()).filter(Boolean).length;

    return [
      title.trim() ? "Đã nhập tiêu đề" : "Chưa nhập tiêu đề",
      hasSuggestions ? `Đã có ${suggestions.length} gợi ý bìa` : suggestionsStatus === "ready" ? "Không có gợi ý bìa, có thể tiếp tục thủ công" : "Chưa yêu cầu gợi ý bìa",
      photoGuidanceReviewed ? `Đã xác nhận hướng dẫn ảnh · ${photoCount} ảnh` : "Chưa xác nhận hướng dẫn ảnh",
    ];
  }, [hasSuggestions, photoFields, photoGuidanceReviewed, suggestions.length, suggestionsStatus, title]);

  function resetForm() {
    setTitle("");
    setAuthor("");
    setGenre("");
    setDescription("");
    setVisibilityLabel("public");
    setSelectedSuggestion(null);
    setSuggestions([]);
    setSuggestionsStatus("idle");
    setSuggestionsError(null);
    setPhotoFields(defaultPhotoFields.map((item) => createPhotoField(item)));
    setPhotoGuidanceReviewed(false);
    setFormError(null);
    onDraftVisibilityChange?.("public");
  }

  async function handleSuggestionSearch() {
    if (!title.trim()) {
      setFormError("Hãy nhập tên sách trước khi tìm gợi ý bìa.");
      return;
    }

    setFormError(null);
    onClearFeedback?.();
    setSuggestionsStatus("loading");
    setSuggestionsError(null);

    try {
      const response = await onRequestSuggestions(title);
      setSuggestions(response.items);
      setSelectedSuggestion(null);
      setSuggestionsStatus("ready");
    } catch (error) {
      setSuggestions([]);
      setSuggestionsStatus("error");
      setSuggestionsError(error instanceof Error ? error.message : "Không thể tải gợi ý bìa.");
    }
  }

  function handleSuggestionSelect(suggestion: BookCoverSuggestion) {
    setSelectedSuggestion(suggestion);
    if (!author.trim() && suggestion.author) {
      setAuthor(suggestion.author);
    }
    if (!genre.trim() && suggestion.genre) {
      setGenre(suggestion.genre);
    }
  }

  function updatePhotoField(index: number, value: string) {
    setPhotoFields((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, value } : item)));
  }

  function addPhotoField() {
    setPhotoFields((current) => [...current, createPhotoField("")]);
  }

  function removePhotoField(index: number) {
    setPhotoFields((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function handleSubmit() {
    const draft = buildDraft({
      title,
      author,
      genre,
      description,
      selectedSuggestionId: selectedSuggestion?.id,
      selectedCoverImageUrl: selectedSuggestion?.coverImageUrl ?? null,
      photoImageUrls: photoFields.map((item) => item.value),
      visibilityLabel,
    });

    if (!draft.title) {
      setFormError("Tiêu đề là thông tin bắt buộc để bắt đầu tạo tin.");
      return;
    }

    if (!photoGuidanceReviewed) {
      setFormError("Bạn cần xác nhận đã xem hướng dẫn ảnh trước khi lưu tin.");
      return;
    }

    if (draft.photoImageUrls.length === 0) {
      setFormError("Hãy thêm ít nhất một ảnh thực tế của sách để hoàn tất MVP này.");
      return;
    }

    setFormError(null);
    onClearFeedback?.();
    const result = await onSave(draft);

    if (result.mode === "server" || result.mode === "session_fallback") {
      resetForm();
    }
  }

  return (
    <Card className="flex flex-col gap-6 p-6 md:p-7" id="create-listing-flow">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-primary">Tạo tin mới</p>
          <h2 className="text-3xl font-semibold text-brand-secondary font-[Gelasio]">Nhập tiêu đề trước, hoàn thiện tin nhanh sau đó</h2>
          <p className="text-sm leading-7 text-brand-ink-muted">Luồng này ưu tiên tốc độ đăng sách trao đổi: tìm bìa theo tiêu đề, chọn nhãn hiển thị phù hợp, xem note ảnh thật rồi lưu tin về danh sách của bạn.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {stepSummary.map((item) => (
            <Badge className="px-3 py-1.5 text-[11px] uppercase tracking-[0.12em]" key={item} tone="outline">
              {item}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.2fr_auto] md:items-end">
        <Input
          hint="Nhập đúng tên sách để Bookflow trả về gợi ý bìa và metadata gần nhất."
          label="Bước 1 · Tên sách"
          name="listing-title"
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ví dụ: Dune hoặc Nhà giả kim"
          value={title}
        />
        <Button className="md:min-w-44" disabled={suggestionsStatus === "loading" || title.trim().length === 0} onClick={() => void handleSuggestionSearch()}>
          {suggestionsStatus === "loading" ? "Đang tìm bìa..." : "Lấy gợi ý bìa"}
        </Button>
      </div>

      {suggestionsStatus !== "idle" ? (
        <CoverSuggestionPicker
          errorMessage={suggestionsError}
          isLoading={suggestionsStatus === "loading"}
          onSelect={handleSuggestionSelect}
          onSelectManual={() => setSelectedSuggestion(null)}
          selectedSuggestionId={selectedSuggestion?.id}
          suggestions={suggestions}
          title={title}
        />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-5">
          <Card className="flex flex-col gap-4 p-5">
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Bước 3 · Metadata & nhãn hiển thị</p>
              <p className="text-sm leading-7 text-brand-ink-muted">Gợi ý chỉ hỗ trợ điền nhanh. Bạn vẫn có thể chỉnh thông tin theo cuốn sách thật của mình trước khi lưu.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Tác giả" name="listing-author" onChange={(event) => setAuthor(event.target.value)} placeholder="Có thể để trống nếu chưa có" value={author} />
              <Input label="Thể loại" name="listing-genre" onChange={(event) => setGenre(event.target.value)} placeholder="Ví dụ: Văn học, Fantasy..." value={genre} />
            </div>

            <label className="flex flex-col gap-2 text-sm font-medium text-brand-ink" htmlFor="listing-description">
              <span>Mô tả nhanh cho trao đổi</span>
              <textarea
                className="focus-ring min-h-32 rounded-[16px] border border-brand-border bg-white px-4 py-3 text-base text-brand-ink placeholder:text-brand-ink-muted"
                id="listing-description"
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Tình trạng sách, ghi chú nổi bật, hoặc điều bạn muốn người nhận biết trước khi trao đổi."
                value={description}
              />
            </label>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-brand-ink">Nhãn hiển thị</p>
              <div className="grid gap-3">
                {visibilityOptions.map((option) => {
                  const isActive = option.value === visibilityLabel;

                  return (
                    <button
                      aria-pressed={isActive}
                      className={`focus-ring rounded-[20px] border px-4 py-4 text-left transition-colors ${isActive ? "border-brand-primary bg-[#fff4e7]" : "border-brand-border bg-white hover:bg-brand-cream/35"}`}
                      key={option.value}
                      onClick={() => setVisibilityLabel(option.value)}
                      type="button"
                    >
                      <p className="text-sm font-semibold text-brand-ink">{option.label}</p>
                      <p className="mt-1 text-sm leading-7 text-brand-ink-muted">{option.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card className="flex flex-col gap-4 p-5">
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-secondary">Bước 4 · Ảnh thực tế của sách</p>
              <p className="text-sm leading-7 text-brand-ink-muted">Repo hiện chưa có upload ảnh hoàn chỉnh, nên MVP này nhận đường dẫn ảnh để bạn kiểm thử luồng tạo tin mà không dựng thêm một harness riêng.</p>
            </div>

            <div className="grid gap-3">
              {photoFields.map((photo, index) => (
                <div className="grid gap-3 md:grid-cols-[1fr_auto]" key={photo.id}>
                  <Input
                    label={`Ảnh thực tế ${index + 1}`}
                    name={`listing-photo-${index + 1}`}
                    onChange={(event) => updatePhotoField(index, event.target.value)}
                    placeholder="https://..."
                    value={photo.value}
                  />
                  <div className="flex items-end gap-2">
                    {photoFields.length > 1 ? (
                      <Button className="whitespace-nowrap" onClick={() => removePhotoField(index)} variant="ghost">
                        Xoá ảnh
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <Button onClick={addPhotoField} variant="subtle">Thêm một ảnh khác</Button>
          </Card>
        </div>

        <ListingPhotoGuidance
          acknowledgementLabel="Mình đã xem yêu cầu ảnh thật, đủ sáng và sẵn sàng dùng ảnh này cho tin trao đổi"
          description="Bookflow giữ cùng một note an toàn trong lúc tạo tin để người đăng không bỏ qua chất lượng ảnh và các rủi ro lộ thông tin riêng tư."
          footnote="Nếu chưa có gợi ý bìa phù hợp, ảnh thật của sách vẫn là tín hiệu chính giúp thành viên khác đánh giá mức độ đáng tin của listing."
          isAcknowledged={photoGuidanceReviewed}
          onAcknowledgementChange={setPhotoGuidanceReviewed}
        />
      </div>

      {selectedSuggestion ? (
        <div className="rounded-[22px] bg-brand-cream/60 px-4 py-4 text-sm leading-7 text-brand-ink-muted">
          Bạn đang dùng ảnh bìa gợi ý cho <span className="font-semibold text-brand-ink">{selectedSuggestion.sourceTitle ?? title}</span>. Nếu ảnh thật khác bản in gợi ý, hãy giữ metadata đúng với cuốn sách của bạn và ưu tiên ảnh thực tế phía trên.
        </div>
      ) : null}

      {formError ? <p className="text-sm font-medium text-status-danger">{formError}</p> : null}
      {saveError ? <p className="text-sm font-medium text-status-danger">{saveError}</p> : null}
      {saveMessage ? <p className="text-sm font-medium text-status-success">{saveMessage}</p> : null}

      <Button className="orange-button-shadow w-full justify-center py-4 text-base" disabled={isSaving} onClick={() => void handleSubmit()}>
        {isSaving ? "Đang lưu tin sách..." : "Lưu tin vào khu vực sách đã đăng"}
      </Button>
    </Card>
  );
}
