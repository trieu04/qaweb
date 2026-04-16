# Feature Specification: Kiểm duyệt bình luận và quản lý sách trao đổi

**Feature Branch**: `004-exchange-safety-controls`  
**Created**: 2026-04-12  
**Status**: Draft  
**Input**: User description: "1. Quản lý bình luận trên web (từ khoá, kiểm duyệt AI) 2. Trang quản lý sách đã đăng - Thêm trang để người dùng tạo, xem sách cần trao đổi - người dùng dùng chỉ cần nhập title, ảnh sách sẽ hiện ra để người dùng chọn - thêm note yêu cầu trước khi chụp ảnh (ví dụ đủ sáng, cuốn sách đặt trong khung hình) 3. Thêm policy về độ tuổi (kiểu nếu dưới 18t thì tự động ẩn mấy cái sách tag 18+)"

## Clarifications

### Session 2026-04-12

- Q: Ai được phép duyệt và khôi phục bình luận bị gắn cờ? → A: Chỉ admin/moderator chuyên trách
- Q: Nguồn xác định độ tuổi nào là căn cứ chính để áp dụng ẩn nội dung 18+? → A: Tuổi từ hồ sơ tài khoản
- Q: Bề mặt bình luận công khai nào nằm trong phạm vi kiểm duyệt của feature này? → A: Mọi bề mặt công khai
- Q: Khi kiểm tra từ khoá và kiểm duyệt AI cho ra kết quả khác nhau, trạng thái mặc định của bình luận là gì? → A: Giữ để duyệt
- Q: Khi người dùng dưới 18 tuổi mở trực tiếp một listing 18+, những gì phải bị ẩn hoàn toàn? → A: Ẩn toàn bộ

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tạo và quản lý sách đã đăng để trao đổi (Priority: P1)

Một thành viên muốn có một nơi riêng để tạo và xem lại các đầu sách mình đăng để trao đổi. Họ chỉ cần nhập tiêu đề sách, chọn ảnh bìa gợi ý phù hợp, đọc hướng dẫn chụp ảnh rõ ràng trước khi bổ sung hình thực tế, rồi lưu bài đăng mà không phải nhập lại quá nhiều thông tin thủ công.

**Why this priority**: Đây là điểm bắt đầu của vòng đời trao đổi. Nếu thành viên không thể tạo và quản lý đầu sách đã đăng một cách nhanh và dễ hiểu, sẽ không có đủ nguồn cung cho các luồng duyệt và gửi yêu cầu trao đổi.

**Independent Test**: Thành viên mở trang quản lý sách đã đăng, tạo một đầu sách mới bằng luồng nhập tiêu đề trước, chọn ảnh bìa gợi ý, đọc ghi chú chụp ảnh, lưu bài đăng, rồi quay lại danh sách để kiểm tra đầu sách vừa tạo xuất hiện đúng.

**Acceptance Scenarios**:

1. **Given** thành viên mở trang quản lý sách đã đăng, **When** họ chọn tạo đầu sách mới, **Then** hệ thống đưa họ vào luồng tạo sách dành cho trao đổi thay vì một luồng bán hàng hoặc thương mại điện tử.
2. **Given** thành viên nhập tiêu đề sách, **When** hệ thống tìm được các lựa chọn phù hợp, **Then** thành viên có thể xem và chọn ảnh bìa gợi ý trước khi hoàn tất bài đăng.
3. **Given** thành viên sắp bổ sung ảnh thực tế của cuốn sách, **When** họ đến bước ảnh, **Then** hệ thống hiển thị ghi chú hướng dẫn rõ ràng về điều kiện chụp như đủ sáng và đặt cuốn sách trong khung hình.
4. **Given** thành viên đã lưu đầu sách mới, **When** họ quay về trang quản lý sách đã đăng, **Then** họ nhìn thấy đầu sách đó cùng trạng thái cơ bản để tiếp tục quản lý.

---

### User Story 2 - Kiểm soát bình luận công khai an toàn (Priority: P2)

Một thành viên muốn trao đổi ý kiến công khai trên nền tảng mà không làm giảm cảm giác an toàn của cộng đồng. Hệ thống cần tự động sàng lọc bình luận bằng từ khoá và kiểm duyệt AI trên mọi bề mặt bình luận công khai của web, đồng thời cho phép người có trách nhiệm xử lý các bình luận bị gắn cờ trước khi chúng gây hại.

**Why this priority**: Bình luận công khai là nơi dễ phát sinh spam, quấy rối, hoặc nội dung không phù hợp. Nếu không có lớp kiểm duyệt cơ bản, niềm tin vào cộng đồng trao đổi sách sẽ giảm nhanh.

**Independent Test**: Gửi một bình luận an toàn để xác nhận nó được hiển thị đúng; gửi một bình luận chứa từ khoá cấm hoặc bị hệ thống tự động đánh giá là không an toàn để xác nhận bình luận không xuất hiện công khai và đi vào hàng chờ xử lý.

**Acceptance Scenarios**:

1. **Given** thành viên gửi một bình luận an toàn trên bất kỳ bề mặt bình luận công khai nào của web, **When** hệ thống kiểm tra nội dung và không phát hiện tín hiệu rủi ro, **Then** bình luận được hiển thị công khai cho cộng đồng.
2. **Given** thành viên gửi bình luận chứa từ khoá bị chặn hoặc bị kiểm duyệt AI đánh giá là không an toàn, **When** hệ thống xử lý, **Then** bình luận không được hiển thị công khai ngay lập tức và được gắn trạng thái chờ duyệt.
3. **Given** admin hoặc moderator chuyên trách mở danh sách bình luận bị gắn cờ, **When** họ xem một mục, **Then** họ thấy lý do bị gắn cờ và có thể đưa ra quyết định xử lý phù hợp.
4. **Given** một bình luận bị từ chối hoặc ẩn, **When** người gửi quay lại xem trạng thái của bình luận đó, **Then** họ nhận được giải thích dễ hiểu thay vì một lỗi mơ hồ.

---

### User Story 3 - Tự động ẩn nội dung 18+ với thành viên dưới 18 tuổi (Priority: P3)

Một thành viên chưa đủ 18 tuổi cần được bảo vệ khỏi các đầu sách và nội dung gắn nhãn 18+ trong quá trình duyệt nền tảng. Hệ thống phải tự động lọc các nội dung đó khỏi danh sách, tìm kiếm, và trang chi tiết để trải nghiệm vẫn phù hợp với độ tuổi.

**Why this priority**: Đây là yêu cầu an toàn nội dung có tác động trực tiếp tới phạm vi hiển thị của sản phẩm. Nếu không được xử lý thống nhất, nền tảng có thể vô tình hiển thị nội dung không phù hợp cho nhóm người dùng vị thành niên.

**Independent Test**: Đăng nhập bằng tài khoản dưới 18 tuổi, duyệt danh sách và mở trực tiếp một liên kết đến đầu sách gắn nhãn 18+, rồi xác nhận nội dung bị ẩn; sau đó đăng nhập bằng tài khoản đủ tuổi và xác nhận nội dung vẫn hiển thị theo chính sách.

**Acceptance Scenarios**:

1. **Given** hồ sơ tài khoản của thành viên xác định họ dưới 18 tuổi, **When** họ duyệt danh sách hoặc tìm kiếm sách, **Then** các đầu sách gắn nhãn 18+ không xuất hiện trong kết quả tiêu chuẩn.
2. **Given** tài khoản dưới 18 tuổi truy cập trực tiếp vào một đầu sách gắn nhãn 18+, **When** trang được mở, **Then** hệ thống chặn toàn bộ nội dung của đầu sách đó, không để lộ ảnh bìa, tiêu đề, mô tả, bình luận công khai, hay thông tin người đăng, và thay bằng thông báo hạn chế phù hợp.
3. **Given** tài khoản đủ tuổi truy cập đầu sách gắn nhãn 18+, **When** hệ thống kiểm tra điều kiện hiển thị, **Then** đầu sách vẫn có thể được xem cùng nhãn cảnh báo rõ ràng.

## Design Alignment *(mandatory for user-facing work)*

### Figma References

- **Primary design source**: Approved Bookflow design exports in `docs/design`
- **Screens covered by this spec**: Trang quản lý sách đã đăng, luồng tạo sách trao đổi, bước chọn ảnh bìa, bước hướng dẫn chụp ảnh, mọi bề mặt bình luận công khai và trạng thái kiểm duyệt của chúng, trạng thái chặn nội dung 18+
- **Approved deviations**: Các màn hình mới chưa có frame riêng phải mở rộng từ hệ thống phân cấp, nhịp điệu nội dung, và mẫu tương tác hiện có của Bookflow; mọi khác biệt lớn so với thiết kế gốc cần được ghi nhận trước khi triển khai

### Responsive Expectations

- **Supported breakpoints**: Mobile, tablet, and desktop
- **Layout behavior**: Danh sách sách đã đăng phải dễ quét ở mọi kích thước màn hình; luồng tạo sách phải giữ tiến trình rõ ràng trên màn hình nhỏ; danh sách bình luận bị gắn cờ và trạng thái chặn nội dung phải vẫn dễ hiểu mà không yêu cầu cuộn ngang
- **State coverage**: Trải nghiệm phải định nghĩa rõ trạng thái mặc định, loading, empty, error, success, disabled, restricted, và flagged nơi phù hợp

### Edge Cases

- Khi thành viên nhập tiêu đề quá chung và nhận nhiều lựa chọn ảnh bìa gần giống nhau, hệ thống phải giúp họ phân biệt mà không gây nhầm lẫn bài đăng
- Khi không tìm thấy ảnh bìa phù hợp từ tiêu đề đã nhập, thành viên vẫn phải hiểu cách tiếp tục tạo bài đăng
- Khi thành viên chụp ảnh không đáp ứng yêu cầu tối thiểu, hệ thống phải nhắc lại tiêu chuẩn ảnh thay vì để họ đoán
- Khi bình luận chứa cả nội dung bình thường lẫn cụm từ bị cấm hoặc dấu hiệu quấy rối mơ hồ, hệ thống phải ưu tiên an toàn và chuyển bình luận sang trạng thái chờ duyệt thay vì hiển thị công khai
- Khi một bình luận bị gắn cờ nhầm, người kiểm duyệt phải có cách khôi phục hiển thị mà không làm mất lịch sử xử lý
- Khi tài khoản chưa có thông tin tuổi hoặc không đủ bằng chứng xác nhận đủ 18 tuổi, nội dung 18+ phải tiếp tục bị ẩn theo chính sách an toàn mặc định
- Khi thành viên dưới 18 tuổi nhận được liên kết trực tiếp đến đầu sách 18+, hệ thống không được để lộ bất kỳ nội dung nào của đầu sách đó, bao gồm ảnh bìa, tiêu đề, mô tả, bình luận công khai, và thông tin người đăng

## Requirements *(mandatory)*

### Functional Requirements

- **FR-000**: Tính năng PHẢI bảo toàn phạm vi trao đổi sách của Bookflow và KHÔNG ĐƯỢC đưa vào hành vi mua bán hoặc thương mại điện tử trừ khi được phê duyệt rõ ràng.
- **FR-001**: Hệ thống PHẢI cung cấp một trang riêng để thành viên tạo mới và xem lại các đầu sách họ đăng để trao đổi.
- **FR-002**: Luồng tạo đầu sách PHẢI bắt đầu từ việc nhập tiêu đề sách và dùng tiêu đề đó để đề xuất các lựa chọn ảnh bìa phù hợp cho thành viên chọn.
- **FR-003**: Thành viên PHẢI có thể chọn một ảnh bìa gợi ý trước khi hoàn tất bài đăng, và hệ thống PHẢI cung cấp cách tiếp tục rõ ràng nếu không có lựa chọn phù hợp.
- **FR-004**: Trước khi thành viên bổ sung ảnh thực tế của cuốn sách, hệ thống PHẢI hiển thị ghi chú hướng dẫn chụp ảnh rõ ràng, bao gồm tối thiểu yêu cầu đủ sáng và cuốn sách nằm trọn trong khung hình.
- **FR-005**: Trang quản lý sách đã đăng PHẢI cho phép thành viên xem danh sách đầu sách của họ cùng các thông tin đủ để nhận biết và tiếp tục quản lý từng đầu sách.
- **FR-006**: Hệ thống PHẢI hỗ trợ và kiểm duyệt bình luận công khai trên mọi bề mặt công khai của web thuộc phạm vi sản phẩm, đồng thời giữ nguyên định hướng trao đổi sách của Bookflow thay vì mở rộng sang hành vi mạng xã hội hoặc thương mại điện tử ngoài phạm vi.
- **FR-007**: Mọi bình luận công khai PHẢI đi qua bước kiểm tra bằng từ khoá và kiểm duyệt AI trước khi được hiển thị công khai hoặc xác nhận là an toàn.
- **FR-008**: Bình luận bị phát hiện vi phạm hoặc có rủi ro cao KHÔNG ĐƯỢC hiển thị công khai ngay lập tức; nếu kiểm tra từ khoá hoặc kiểm duyệt AI phát hiện tín hiệu rủi ro, hệ thống PHẢI mặc định chuyển bình luận đó sang trạng thái chờ duyệt cho đến khi admin hoặc moderator chuyên trách đưa ra quyết định.
- **FR-009**: Chỉ admin hoặc moderator chuyên trách PHẢI có khả năng xem danh sách bình luận bị gắn cờ, thấy lý do bị gắn cờ, và thực hiện quyết định xử lý phù hợp.
- **FR-010**: Khi bình luận của thành viên bị chặn, ẩn, hoặc giữ lại để xem xét, hệ thống PHẢI cung cấp phản hồi dễ hiểu về trạng thái đó cho người gửi.
- **FR-011**: Hệ thống PHẢI cho phép gắn nhãn đầu sách là 18+ khi nội dung của đầu sách thuộc phạm vi cần hạn chế độ tuổi.
- **FR-012**: Thành viên dưới 18 tuổi KHÔNG ĐƯỢC nhìn thấy các đầu sách gắn nhãn 18+ trong danh sách, tìm kiếm, đề xuất, hoặc các bề mặt hiển thị công khai tiêu chuẩn.
- **FR-013**: Khi thành viên dưới 18 tuổi truy cập trực tiếp vào đầu sách gắn nhãn 18+, hệ thống PHẢI chặn toàn bộ nội dung của đầu sách đó, bao gồm ảnh bìa, tiêu đề, mô tả, bình luận công khai, và thông tin người đăng, rồi thay bằng thông báo hạn chế phù hợp với độ tuổi.
- **FR-014**: Thành viên đủ điều kiện độ tuổi PHẢI vẫn xem được đầu sách gắn nhãn 18+ cùng cảnh báo nội dung rõ ràng.
- **FR-015**: Điều kiện hiển thị nội dung 18+ PHẢI được xác định từ tuổi hoặc ngày sinh trong hồ sơ tài khoản; nếu hồ sơ thiếu, chưa xác minh, hoặc không thể xác nhận thành viên đã đủ 18 tuổi, nội dung 18+ PHẢI mặc định bị ẩn.
- **FR-016**: Chính sách độ tuổi PHẢI được áp dụng nhất quán cho cả nội dung sách và bình luận công khai gắn với đầu sách 18+.
- **FR-017**: Toàn bộ nhãn, hướng dẫn, trạng thái, và thông báo trong tính năng này PHẢI nhất quán với ngôn ngữ Tiếng Việt đang dùng trong Bookflow trừ khi phạm vi bản địa hoá được mở rộng sau.
- **FR-018**: Trải nghiệm PHẢI có đầy đủ các trạng thái hỗ trợ cần thiết cho người dùng, bao gồm loading, empty, error, success, flagged, và restricted nơi phù hợp.

### Trust & Safety Requirements *(mandatory for exchange flows)*

- **TS-001**: Trải nghiệm PHẢI thể hiện tối thiểu các tín hiệu tin cậy liên quan đến người đăng sách và ngữ cảnh trao đổi để thành viên hiểu mình đang tương tác với ai.
- **TS-002**: Hệ thống PHẢI định nghĩa rõ cách xử lý bình luận không an toàn, lạm dụng, spam, hoặc không phù hợp, bao gồm chặn tự động, giữ lại để xem xét, ưu tiên trạng thái chờ duyệt khi có bất kỳ tín hiệu rủi ro nào, và quyết định xử lý bởi admin hoặc moderator chuyên trách.
- **TS-003**: Nếu bình luận hoặc mô tả sách đề cập tới hẹn gặp hoặc gửi nhận sách, hệ thống PHẢI duy trì các kỳ vọng handoff an toàn phù hợp với nguyên tắc trao đổi trực tiếp của Bookflow.
- **TS-004**: Hệ thống PHẢI áp dụng chính sách hạn chế độ tuổi như một lớp an toàn nội dung bắt buộc, không phụ thuộc vào việc người dùng có truy cập từ danh sách hay từ liên kết trực tiếp.

### Key Entities *(include if feature involves data)*

- **Posted Book Listing (Đầu sách đã đăng)**: Đầu sách do thành viên tạo để trao đổi, bao gồm tiêu đề, ảnh bìa đã chọn, ảnh thực tế, trạng thái hiển thị, và thông tin nhận diện cần thiết để quản lý lại trong trang cá nhân
- **Book Cover Suggestion (Gợi ý ảnh bìa)**: Tập lựa chọn hình ảnh đại diện được đề xuất từ tiêu đề sách để thành viên chọn nhanh trong bước tạo bài đăng
- **Public Comment (Bình luận công khai)**: Nội dung do thành viên gửi trên bất kỳ bề mặt công khai nào của web thuộc phạm vi sản phẩm, có trạng thái hiển thị và trạng thái kiểm duyệt đi kèm
- **Moderation Decision (Kết quả kiểm duyệt)**: Kết luận xử lý cho một bình luận bị gắn cờ, bao gồm lý do, trạng thái hiện tại, trạng thái mặc định chờ duyệt khi có tín hiệu rủi ro, và admin hoặc moderator chuyên trách đã xác nhận quyết định
- **Age Visibility Policy (Chính sách hiển thị theo độ tuổi)**: Tập quy tắc xác định đầu sách hoặc bình luận nào bị hạn chế và nhóm người dùng nào được phép xem
- **Age Eligibility Status (Trạng thái đủ tuổi)**: Trạng thái dùng để xác định liệu thành viên có được xem nội dung 18+ hay phải bị giới hạn hiển thị, dựa trên tuổi hoặc ngày sinh trong hồ sơ tài khoản

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-000**: Người dùng có thể hoàn tất hành trình chính của tính năng này theo luồng phù hợp với thiết kế đã phê duyệt trên các breakpoint được hỗ trợ.
- **SC-001**: 85% thành viên thử nghiệm có thể tạo một đầu sách trao đổi mới từ luồng nhập tiêu đề trước trong vòng 2 phút mà không cần hướng dẫn ngoài luồng.
- **SC-002**: 90% thành viên thử nghiệm có thể nhận biết và chọn đúng một ảnh bìa gợi ý phù hợp với cuốn sách họ muốn đăng trong lần đầu sử dụng.
- **SC-003**: 100% bình luận chứa từ khoá bị chặn hoặc bị kiểm duyệt AI xác định là không an toàn trong bộ kiểm thử chuẩn không xuất hiện công khai trước khi có quyết định xử lý.
- **SC-004**: 90% người kiểm duyệt trong thử nghiệm có thể mở một bình luận bị gắn cờ, hiểu lý do, và hoàn tất quyết định xử lý trong vòng 30 giây.
- **SC-005**: Tài khoản dưới 18 tuổi không nhìn thấy đầu sách hoặc bình luận công khai gắn với nội dung 18+ trong 100% kịch bản kiểm thử danh sách, tìm kiếm, đề xuất, và truy cập trực tiếp.
- **SC-006**: 80% thành viên thử nghiệm cho biết hướng dẫn chụp ảnh là đủ rõ để họ biết cần chuẩn bị gì trước khi bổ sung ảnh thực tế của sách.

## Assumptions

- Tính năng mới tiếp tục dùng ngôn ngữ sản phẩm hiện có của Bookflow: thành viên, đầu sách trao đổi, yêu cầu trao đổi, và niềm tin cộng đồng
- Các màn hình mới sẽ kế thừa hệ thống thiết kế và cấu trúc nội dung từ các xuất bản thiết kế hiện có trong `docs/design` cho đến khi có frame riêng được phê duyệt
- Phạm vi bình luận trong bản đặc tả này áp dụng cho mọi bề mặt bình luận công khai trên web, không bao gồm chat riêng tư giữa hai thành viên
- Hồ sơ tài khoản là nguồn dữ liệu chính để xác định trạng thái đủ tuổi của thành viên cho mục đích áp dụng chính sách hiển thị
- Khi chưa đủ thông tin xác định độ tuổi, sản phẩm ưu tiên hướng an toàn mặc định là ẩn nội dung 18+
