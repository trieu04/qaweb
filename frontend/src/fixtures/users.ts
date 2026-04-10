import type { UserProfile } from "@/lib/types";

export const users: UserProfile[] = [
  {
    id: "user-1",
    displayName: "An Nhiên",
    avatarUrl: "https://i.pravatar.cc/160?img=32",
    locationLabel: "Quận 3, TP.HCM",
    ratingAverage: 4.9,
    ratingCount: 54,
    completedExchangeCount: 18,
    trustBadges: ["verified-email", "trusted-member"],
    onlineStatus: "online"
  },
  {
    id: "user-2",
    displayName: "Minh Khang",
    avatarUrl: "https://i.pravatar.cc/160?img=12",
    locationLabel: "Ba Đình, Hà Nội",
    ratingAverage: 4.7,
    ratingCount: 31,
    completedExchangeCount: 11,
    trustBadges: ["verified-email", "verified-phone"],
    onlineStatus: "recently-active"
  },
  {
    id: "user-3",
    displayName: "Thảo Vy",
    avatarUrl: "https://i.pravatar.cc/160?img=44",
    locationLabel: "Hải Châu, Đà Nẵng",
    ratingAverage: 4.8,
    ratingCount: 42,
    completedExchangeCount: 15,
    trustBadges: ["verified-phone", "trusted-member"],
    onlineStatus: "offline"
  }
];

export const currentUser = users[0];
