import { Play } from "lucide-react";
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
    title: "Cộng đồng là trên hết",
    description: "Bookflow ưu tiên kết nối thật và những cuộc trao đổi có trách nhiệm trong cộng đồng yêu sách."
  },
  {
    title: "Tin cậy & An toàn",
    description: "Mọi bề mặt đều nhắc lại tín hiệu an toàn, từ profile đến chat và request actions."
  },
  {
    title: "Đọc sách có ý nghĩa",
    description: "Không chỉ đổi sách, Bookflow giúp vòng đời tri thức tiếp tục qua những người đọc mới."
  }
];

export function HeroSection() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-6">
        <p className="section-kicker">Chào mừng đến Bookflow</p>
        <h1 className="text-[clamp(2.8rem,5vw,4.8rem)] font-bold leading-[1.05] tracking-[-0.04em] text-brand-secondary">
          Nơi những cuốn sách hay bắt đầu một hành trình mới.
        </h1>
        <p className="max-w-xl text-lg leading-8 text-brand-ink-muted">
          Kết nối người đọc, chia sẻ tri thức và tạo nên các cuộc trao đổi sách an toàn với trải nghiệm trực quan, hiện đại và dễ tin cậy.
        </p>
        <Button className="orange-button-shadow rounded-full px-8 py-4 text-base">Trao đổi sách ngay</Button>
      </div>
      <div className="placeholder-grid bookflow-shadow-hero aspect-[1.08] rounded-[34px] border border-[#ebe5da]" />
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div className="space-y-3">
          <p className="section-kicker">Cách hoạt động</p>
          <h2 className="text-[clamp(2.1rem,4vw,3.4rem)] font-bold leading-[1.1] tracking-[-0.03em] text-brand-secondary">
            Cách Bookflow hoạt động
          </h2>
        </div>
        <p className="max-w-2xl text-lg leading-8 text-brand-ink-muted">
          Bắt đầu từ cuốn sách bạn sẵn sàng chia sẻ, sau đó khám phá, gửi yêu cầu và chốt một điểm hẹn an toàn để hoàn tất cuộc trao đổi.
        </p>
      </div>
      <div className="surface-card bookflow-shadow-hero overflow-hidden rounded-[34px] border-0 bg-white p-6 md:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative overflow-hidden rounded-[28px] placeholder-grid aspect-[1.2]">
            <button
              aria-label="Xem video hướng dẫn trao đổi sách"
              className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f2e3ce] text-3xl text-brand-primary shadow-lg"
              type="button"
            >
              <Play aria-hidden className="h-8 w-8 fill-current" />
            </button>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-brand-secondary px-3 py-6 text-xs font-semibold uppercase tracking-[0.2em] text-white [writing-mode:vertical-rl]">
              Hướng dẫn
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {howItWorksSteps.map((step) => (
              <div className="space-y-3" key={step.number}>
                <div className="grid h-12 w-12 place-items-center rounded-full bg-[#dfe9df] text-lg font-semibold text-brand-secondary">{step.number}</div>
                <h3 className="text-xl font-semibold text-brand-ink">{step.title}</h3>
                <p className="text-sm leading-7 text-brand-ink-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-[0.92fr_1.08fr]">
      <div className="space-y-5">
        <p className="section-kicker">Về chúng tôi</p>
        <h2 className="text-[clamp(2.1rem,4vw,3.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-brand-secondary">
          Chúng tôi xây Bookflow để việc đọc tiếp tục lan toả sau khi bạn gấp trang cuối.
        </h2>
        <p className="text-lg leading-8 text-brand-ink-muted">
          Bookflow mang trải nghiệm trao đổi sách vào một giao diện thân thiện, nơi người dùng dễ dàng nhận diện độ uy tín, phối hợp trao đổi và tìm thấy cuốn tiếp theo mình muốn đọc.
        </p>
        <Button className="rounded-full px-7 py-4" variant="ghost">Khám phá cộng đồng</Button>
      </div>
      <div className="placeholder-grid bookflow-shadow-hero aspect-[1.14] rounded-[34px] border border-[#ebe5da]" />
    </section>
  );
}

export function MissionVisionSection() {
  return (
    <section className="rounded-[34px] bg-brand-secondary px-8 py-10 text-white md:px-12 md:py-14">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4 border-b border-white/15 pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Sứ mệnh</p>
          <h3 className="text-3xl font-semibold">Biến việc trao đổi sách thành một hành trình nhẹ nhàng và đáng tin.</h3>
          <p className="leading-8 text-white/80">
            Mỗi màn hình đều được thiết kế để người dùng thấy rõ giá trị, hiểu quy trình và tự tin tương tác.
          </p>
        </div>
        <div className="space-y-4 md:pl-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/70">Tầm nhìn</p>
          <h3 className="text-3xl font-semibold">Xây một cộng đồng nơi tri thức không nằm yên trên giá sách.</h3>
          <p className="leading-8 text-white/80">
            Bookflow hướng đến một hệ sinh thái đọc mở, nơi mỗi cuốn sách có thể tiếp tục sống trong tay người đọc kế tiếp.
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
        <p className="section-kicker">Giá trị cốt lõi</p>
        <h2 className="mt-3 text-[clamp(2rem,3.5vw,3.1rem)] font-bold tracking-[-0.03em] text-brand-secondary">Những giá trị cốt lõi giữ Bookflow nhất quán</h2>
        <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-brand-primary" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {coreValues.map((value, index) => (
          <div className="surface-card rounded-[28px] border-0 bg-white p-7 shadow-[0_10px_30px_rgba(49,49,49,0.08)]" key={value.title}>
            <div className="mb-5 grid h-14 w-14 place-items-center rounded-[18px] bg-brand-cream text-lg text-brand-primary">0{index + 1}</div>
            <h3 className="text-xl font-semibold text-brand-ink">{value.title}</h3>
            <p className="mt-3 text-sm leading-7 text-brand-ink-muted">{value.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
