import { ArrowRight, Building2, Compass, Play, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const howItWorksSteps = [
  {
    number: "1",
    title: "Đăng sách",
    description: "Đăng những cuốn sách bạn muốn chia sẻ với cộng đồng."
  },
  {
    number: "2",
    title: "Khám phá",
    description: "Duyệt qua hàng ngàn đầu sách từ những người đọc khác."
  },
  {
    number: "3",
    title: "Yêu cầu",
    description: "Gửi yêu cầu trao đổi cuốn sách của bạn lấy cuốn khác."
  },
  {
    number: "4",
    title: "Giao nhận",
    description: "Hẹn gặp an toàn hoặc gửi sách qua đường bưu điện."
  }
];

export const coreValues = [
  {
    title: "Community",
    description: "Tạo ra một cộng đồng những người yêu sách, nơi việc trao đổi không chỉ là sách mà còn là sự kết nối và chia sẻ.",
    icon: <Building2 />
  },
  {
    title: "Accessibility",
    description: "Giúp mọi người tiếp cận sách một cách đơn giản, tiết kiệm và thuận tiện hơn.",
    icon: <Compass />
  },
  {
    title: "Sustainability",
    description: "Khuyến khích tái sử dụng sách, kéo dài vòng đời sản phẩm và giảm lãng phí tài nguyên.",
    icon: <RefreshCw />
  }
];

export function HeroSection() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] ">
      <div className="space-y-6">
        <h1 className="text-[clamp(2.8rem,5vw,4.8rem)] leading-[1.05] tracking-[-0.03em] text-brand-secondary font-[Gelasio]">
          Trao sách an tâm, ươm mầm kết nối
        </h1>
        <p className="max-w-xl text-lg leading-8 text-brand-ink-muted">
          Thay vì để những cuốn sách tâm đắc ngủ quên bám bụi trên giá, hãy trao cho chúng một vòng đời mới bằng cách kết nối với cộng đồng hàng ngàn người yêu sách. Cùng nhau trao đổi những câu chuyện tuyệt vời trên một nền tảng minh bạch và an toàn.
        </p>
        <Button className="orange-button-shadow rounded-full px-8 py-4 text-base">Khám phá sách <ArrowRight /></Button>
      </div>
      <div className="placeholder-grid bookflow-shadow-hero aspect-[1.08] rounded-[34px] border border-[#ebe5da]" />
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[1fr] lg:items-end">
        <div className="space-y-3">
          <h2 className="text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.1] tracking-[-0.03em] text-brand-secondary font-[Gelasio]">
            Cách chúng tôi hoạt động
          </h2>
        </div>
      </div>
      {/* <div className="surface-card bookflow-shadow-hero overflow-hidden rounded-[34px] border-0 p-6 md:p-8"> */}
        <div className="">
          <div className="relative overflow-hidden rounded-[28px] bg-[#1B1D0E4D] aspect-[2] ">
            <button
              aria-label="Xem video hướng dẫn trao đổi sách"
              className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f2e3ce] text-3xl text-brand-primary shadow-lg"
              type="button"
            >
              <Play aria-hidden className="h-8 w-8 fill-current" />
            </button>
          </div>
        </div>
      {/* </div> */}
    </section>
  );
}

export function AboutSection() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">

      <div className="placeholder-grid bookflow-shadow-hero aspect-[1.14] rounded-[34px] border border-[#ebe5da]" />
            <div className="space-y-5">
        <h2 className="text-[clamp(2.1rem,4vw,3.6rem)] leading-[1.08] tracking-[-0.03em] text-brand-secondary font-[Gelasio]">
          BOOKFLOW - Dòng chảy ước mơ về sách
        </h2>
        <p className="text-lg leading-8 text-brand-ink-muted">
          BOOKFLOW được tạo ra bởi những người yêu sách và từng cùng nhau trải qua điều ấy. Không chỉ là một không gian để bạn chia sẻ đam mê đọc, BOOKFLOW mang đến một hệ sinh thái trao đổi an toàn tuyệt đối. Với hệ thống đối soát và giao vận minh bạch, việc của bạn chỉ là chọn sách và tận hưởng niềm vui khi có sách mới và bạn mới, mọi rủi ro khác hãy để BOOKFLOW lo.
        </p>
        <Button className="rounded-full px-7 py-4">Xem thêm</Button>
      </div>
    </section>
  );
}

export function MissionVisionSection() {
  return (
    <section className="rounded-[34px] bg-brand-secondary px-8 py-10 text-white md:px-12 md:py-14">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4 border-b border-white/15 pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
          <h3 className="text-3xl font-semibold font-[Gelasio]">The Mission</h3>
          <p className="leading-8 text-white/80">
            BOOKFLOW trở thành thương hiệu trao đổi sách hàng đầu về uy tín và chất lượng cho các tín đồ yêu sách khắp cả nước, giúp mỗi quyển sách trao tay là một kỉ niệm đáng nhớ.
          </p>
        </div>
        <div className="space-y-4 md:pl-8">
          <h3 className="text-3xl font-semibold font-[Gelasio]">The Vision</h3>
          <p className="leading-8 text-white/80">
            BOOKFLOW tồn tại để xây dựng một nền tảng trao đổi sách an toàn, minh bạch và đáng tin cậy, góp phần lan tỏa văn hóa đọc và thúc đẩy lối sống bền vững trong cộng đồng.
          </p>
        </div>
      </div>
    </section>
  );
}

export function CoreValuesSection() {
  return (
    <section className="space-y-10">
      <div className="text-center">
        <h2 className="mt-3 text-[clamp(2rem,3.5vw,3.1rem)] font-bold tracking-[-0.03em] text-brand-secondary font-[Gelasio]">Core Value</h2>
        <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-brand-primary" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {coreValues.map((value, index) => (
          <div className="surface-card rounded-[28px] border-0 bg-white p-7 shadow-[0_10px_30px_rgba(49,49,49,0.08)]" key={value.title}>
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-[18px] bg-[#1542121A] text-lg text-brand-secondary">
              {value.icon}
            </div>
            <h3 className="text-xl font-semibold text-brand-ink font-[Gelasio]">{value.title}</h3>
            <p className="mt-3 text-sm leading-7 text-brand-ink-muted">{value.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
