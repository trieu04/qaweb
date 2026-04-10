import type { RequestStatus } from "@/lib/types";
import { Badge } from "./Badge";

const statusLabels: Record<RequestStatus, string> = {
  pending: "Đang chờ",
  accepted: "Đã chấp nhận",
  rejected: "Từ chối",
  expired: "Hết hạn",
  completed: "Hoàn tất"
};

const statusTone: Record<RequestStatus, "accent" | "success" | "outline"> = {
  pending: "accent",
  accepted: "success",
  rejected: "outline",
  expired: "outline",
  completed: "success"
};

export function StatusChip({ status }: { status: RequestStatus }) {
  return <Badge tone={statusTone[status]}>{statusLabels[status]}</Badge>;
}
