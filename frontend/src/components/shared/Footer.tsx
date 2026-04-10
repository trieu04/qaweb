import { Facebook, Instagram, Share2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="orange-footer mt-24 text-white">
      <div className="page-shell grid gap-10 py-16 lg:grid-cols-[1.2fr_1.4fr_0.8fr_0.8fr]">
        <div className="space-y-5">
          <div className="grid h-20 w-32 place-items-center rounded-[22px] bg-white/20 text-lg font-semibold">Logo</div>
          <p className="max-w-xs text-sm leading-7 text-white/90">
            Bookflow giúp kết nối những người yêu sách qua hành trình trao đổi ấm áp, an toàn và thuận tiện.
          </p>
        </div>
        <div className="space-y-4 text-sm text-white/90">
          <p className="max-w-sm leading-7">
            Liên hệ và đồng hành cùng cộng đồng Bookflow để trao đổi sách một cách văn minh, minh bạch và có trách nhiệm.
          </p>
          <div className="space-y-2">
            <p>(123) 456-7890</p>
            <p>ABC@gmail.com</p>
          </div>
          <div className="flex gap-3 text-lg">
            <Instagram className="h-5 w-5" />
            <Facebook className="h-5 w-5" />
            <Share2 className="h-5 w-5" />
          </div>
        </div>
        <div className="space-y-4 text-sm text-white/90">
          <p className="text-base font-semibold text-white">Sản phẩm</p>
          {[
            "Khám phá sách",
            "Hồ sơ thành viên",
            "Yêu cầu trao đổi",
            "Chat giao sách",
            "Đánh giá cộng đồng",
            "Trung tâm hỗ trợ"
          ].map((item) => <p key={item}>{item}</p>)}
        </div>
        <div className="space-y-4 text-sm text-white/90">
          <p className="text-base font-semibold text-white">Khám phá</p>
          {["Tài nguyên", "Nhật ký cộng đồng", "Tài liệu an toàn"].map((item) => <p key={item}>{item}</p>)}
        </div>
      </div>
    </footer>
  );
}
