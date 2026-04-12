import { Play } from "lucide-react";

const howItWorksSteps = [
  {
    "number": "1",
    "title": "Tạo hồ sơ",
    "description": "Bắt đầu bằng việc tạo một profile cá nhân mang đậm dấu ấn của bạn"
  },
  {
    "number": "2",
    "title": "Lên kệ & Săn tìm",
    "description": "Đăng tải những cuốn sách bạn muốn trao đổi và tự do khám phá hàng ngàn tựa sách hấp dẫn đang chờ đón từ thư viện khổng lồ của cộng đồng."
  },
  {
    "number": "3",
    "title": "Kết nối & Chốt đơn",
    "description": "Tìm thấy cuốn sách ưng ý? Gửi yêu cầu trao đổi và đợi người bạn đồng điệu xác nhận. Mọi thao tác kết nối và chốt đơn đều diễn ra mượt mà, nhanh chóng chỉ với vài cú click."
  },
  {
    "number": "4",
    "title": "Đặt cọc an toàn",
    "description": "Hệ thống bảo chứng giao dịch với mức cọc nhỏ (25.000đ) từ cả hai phía, cam kết minh bạch, đảm bảo 100% sự nghiêm túc của giao dịch, loại bỏ hoàn toàn các rủi ro lừa đảo hay bùng đơn, mang lại sự an tâm tuyệt đối cho cả người gửi lẫn người nhận."
  },
  {
    "number": "5",
    "title": "Nhận sách liền tay",
    "description": "Bookflow tự động kết nối đối tác vận chuyển đến tận nhà. Ngay khi xác nhận giao dịch thành công, hệ thống sẽ lập tức hoàn lại 100% tiền cọc. Nhận sách, hoàn cọc và để lại đánh giá cho người bạn mới nhé!"
  }
];

export function ExchangeToolbar() {
  return (
    <div className="space-y-12">
      <section className="surface-card bookflow-shadow-hero rounded-[34px] border-0 bg-white p-6 md:p-9">
        <h1 className="mb-8 text-[clamp(2rem,4vw,2.8rem)] font-bold leading-tight tracking-[-0.03em] text-brand-secondary font-[Gelasio]">
          Hướng dẫn nhanh: Cách bắt đầu trao đổi sách
        </h1>
        <div className="grid gap-8">
          <div className="relative aspect-[2] overflow-hidden rounded-[28px] bg-[#1B1D0E4D]">
            <button
              aria-label="Xem video hướng dẫn trao đổi sách"
              className="focus-ring absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f2e3ce] text-3xl text-brand-primary shadow-lg"
              type="button"
            >
              <Play aria-hidden className="h-8 w-8 fill-current" />
            </button>

          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {howItWorksSteps.map((step) => (
              <div className="space-y-3" key={step.number}>
                <div className="grid h-9 w-9 place-items-center rounded-full bg-[#dfe9df] text-lg font-semibold text-brand-secondary">{step.number}</div>
                <h3 className="text-xl font-semibold text-brand-ink">{step.title}</h3>
                <p className="text-sm leading-7 text-brand-ink-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
