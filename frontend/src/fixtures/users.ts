import type { UserProfile } from "@/lib/types";

export const users: UserProfile[] = [
  {
    id: "user-1",
    displayName: "Quỳnh Anh",
    avatarUrl: "https://i.pravatar.cc/160?img=32",
    locationLabel: "Thành phố Hồ Chí Minh",
    ratingAverage: 4.9,
    ratingCount: 54,
    completedExchangeCount: 18,
    trustBadges: ["verified-email", "trusted-member"],
    onlineStatus: "online"
  },
  {
    id: "user-2",
    displayName: "Clara Thorne",
    avatarUrl: "https://i.pravatar.cc/160?img=12",
    locationLabel: "Hồ Chí Minh",
    ratingAverage: 4.7,
    ratingCount: 31,
    completedExchangeCount: 11,
    trustBadges: ["verified-email", "verified-phone"],
    onlineStatus: "recently-active"
  },
  {
    id: "user-3",
    displayName: "Sarah Chen",
    avatarUrl: "https://i.pravatar.cc/160?img=44",
    locationLabel: "Đà Nẵng",
    ratingAverage: 4.8,
    ratingCount: 42,
    completedExchangeCount: 15,
    trustBadges: ["verified-phone", "trusted-member"],
    onlineStatus: "offline"
  },
  {
    id: "user-4",
    displayName: "Lucas Gray",
    avatarUrl: "https://i.pravatar.cc/160?img=16",
    locationLabel: "Hà Nội",
    ratingAverage: 4.6,
    ratingCount: 26,
    completedExchangeCount: 9,
    trustBadges: ["verified-email"],
    onlineStatus: "recently-active"
  }
];

export const currentUser = users[0];
