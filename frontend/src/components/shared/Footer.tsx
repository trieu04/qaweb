import logoUrl from "@/assets/logo.png";

export function Footer() {
  return (
    <footer className="orange-footer mt-24 text-white">
      <div className="page-shell grid gap-10 py-16 lg:grid-cols-[1.2fr_1.4fr_0.8fr_0.8fr]">
        <div className="space-y-5">
          <img
            alt="Bookflow"
            className="h-14 w-auto brightness-0 invert"
            src={logoUrl}
          />
          <p className="max-w-xs text-sm leading-7 text-white/90">
            BOOKFLOW - một hệ sinh thái trao đổi an toàn tuyệt đối.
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
        </div>
        <div className="space-y-4 text-sm text-white/90">
          <p className="text-base font-semibold text-white">Xem thêm</p>
          {[
            "Trang chủ",
            "Trao đổi sách",
            "Review sách",
            "Yêu cầu đổi",
          ].map((item) => <p key={item}>{item}</p>)}
        </div>
        <div className="space-y-4 text-sm text-white/90">
          <p className="text-base font-semibold text-white">Chính sách</p>
          {["Chính sách bảo mật", "Điều khoản", "Chính sách đổi trả"].map((item) => <p key={item}>{item}</p>)}
        </div>
      </div>
    </footer>
  );
}
