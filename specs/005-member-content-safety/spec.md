# Feature Specification: Nội dung blog, gói thành viên, báo cáo và cổng đồng thuận độ tuổi

**Feature Branch**: `005-member-content-safety`  
**Created**: 2026-04-15  
**Status**: Draft  
**Input**: User description: "Tạo trang blog, admin webtite tự soạn bài để up, hỗ trợ SEO; Thông tin gói thành viên (giao diện giống phần core value ở trang chủ); Nút report cho phần review, user profile; tag 18+ trên bookmark, tạo thêm 1 bookmark trong trang trao đổi sách, tag 18+ màu đỏ; Trang cá nhân, trang đăng nhập, lưu ý có chỗ rating cho người dùng; Sau khi đăng nhập sẽ có 1 cái hỏi tuổi (bạn bao nhiêu tuổi) và sau đó có tab 'Chính sách và quyền riêng tư', ở dưới có khung tick 'tôi đồng ý', chính sách bình luận, trao đổi sách, ở dưới có khung 'đã đọc', Chính sách độ tuổi: inform cho ng dùng biết nếu dưới 18 k nên tiêu thụ văn hóa phẩm đồi trụy"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hoàn tất đăng nhập và đồng thuận trước khi dùng nền tảng (Priority: P1)

Một thành viên đăng nhập vào Bookflow và được dẫn qua cổng vào tối thiểu để khai báo tuổi, đọc các chính sách liên quan, và xác nhận đồng ý hoặc đã đọc trước khi tiếp tục dùng các khu vực chính của nền tảng. Trải nghiệm này giúp nền tảng áp dụng chính sách độ tuổi rõ ràng ngay từ đầu mà không làm người dùng mất phương hướng.

**Why this priority**: Đây là cổng an toàn và tuân thủ cho toàn bộ trải nghiệm sau đăng nhập. Nếu không có bước này, các yêu cầu về độ tuổi, quyền riêng tư, bình luận, và trao đổi sách sẽ bị áp dụng thiếu nhất quán.

**Independent Test**: Thành viên mở trang đăng nhập, đăng nhập thành công, khai báo tuổi, đọc các tab chính sách, tick các ô xác nhận bắt buộc, rồi tiếp tục vào nền tảng và kiểm tra trạng thái đồng thuận đã được ghi nhận.

**Acceptance Scenarios**:

1. **Given** thành viên vừa đăng nhập thành công lần đầu hoặc chưa hoàn tất đồng thuận bắt buộc, **When** hệ thống kiểm tra trạng thái hồ sơ, **Then** thành viên được đưa vào bước hỏi tuổi trước khi tiếp tục tới các khu vực chính của nền tảng.
2. **Given** thành viên đang ở bước sau đăng nhập, **When** họ xem tab "Chính sách và quyền riêng tư", **Then** hệ thống hiển thị nội dung chính sách cùng ô tick "Tôi đồng ý" rõ ràng trước khi cho phép hoàn tất bước này.
3. **Given** thành viên đang ở bước sau đăng nhập, **When** họ xem tab chính sách bình luận và chính sách trao đổi sách, **Then** mỗi tab hiển thị nội dung tương ứng cùng ô xác nhận "Đã đọc" độc lập.
4. **Given** thành viên khai báo dưới 18 tuổi, **When** họ đọc tab chính sách độ tuổi, **Then** hệ thống thông báo rõ rằng người dưới 18 tuổi không nên tiêu thụ văn hoá phẩm đồi trụy và áp dụng trải nghiệm phù hợp với chính sách này.
5. **Given** thành viên chưa hoàn tất đủ các ô xác nhận bắt buộc, **When** họ cố tiếp tục, **Then** hệ thống chặn hành động và chỉ rõ phần nào còn thiếu.

---

### User Story 2 - Xem blog và thông tin gói thành viên rõ ràng (Priority: P2)

Một khách truy cập hoặc thành viên muốn đọc bài viết blog do admin xuất bản và xem thông tin các gói thành viên theo cách dễ quét, nhất quán với phần core value ở trang chủ. Họ cần tìm thấy nội dung sản phẩm và lợi ích thành viên một cách rõ ràng, dễ chia sẻ, và phù hợp với hiển thị tìm kiếm.

**Why this priority**: Blog và thông tin gói thành viên giúp giải thích giá trị sản phẩm, nuôi dưỡng niềm tin, và hỗ trợ tăng trưởng. Đây là lớp nội dung công khai quan trọng nhưng không nên làm lệch phạm vi trao đổi sách của Bookflow.

**Independent Test**: Mở trang blog công khai, xem danh sách bài viết và một bài chi tiết, sau đó mở khu vực thông tin gói thành viên và xác nhận cách trình bày dễ quét, giống nhịp điệu thị giác của phần core value trên trang chủ.

**Acceptance Scenarios**:

1. **Given** người dùng mở trang blog, **When** trang tải xong, **Then** họ nhìn thấy danh sách bài viết đã xuất bản với tiêu đề, mô tả ngắn, và đường dẫn rõ ràng để mở chi tiết.
2. **Given** người dùng mở một bài blog đã xuất bản, **When** trang hiển thị, **Then** nội dung bài viết có tiêu đề, phần mô tả ngắn phù hợp cho hiển thị tìm kiếm, và cấu trúc đọc dễ theo dõi.
3. **Given** người dùng mở khu vực thông tin gói thành viên, **When** nội dung xuất hiện, **Then** các gói được trình bày theo bố cục và nhịp điệu gần với phần core value ở trang chủ thay vì một bảng giá thương mại điện tử.
4. **Given** chưa có bài blog nào được xuất bản hoặc chưa có gói thành viên nào sẵn sàng hiển thị, **When** người dùng mở trang tương ứng, **Then** hệ thống hiển thị trạng thái rỗng dễ hiểu thay vì một màn hình trống.

---

### User Story 3 - Admin soạn và xuất bản blog hỗ trợ SEO (Priority: P3)

Một quản trị viên muốn tự soạn bài blog trực tiếp trong website, lưu bản nháp, và xuất bản nội dung công khai với các trường cần thiết để hỗ trợ SEO cơ bản. Họ cần một luồng đủ rõ để quản lý nội dung mà không phải phụ thuộc vào quy trình ngoài hệ thống.

**Why this priority**: Đây là phần vận hành cần thiết để trang blog thực sự có nội dung sống. Nếu admin không thể tạo và cập nhật bài viết trực tiếp trên web, phần blog công khai sẽ không bền vững.

**Independent Test**: Đăng nhập bằng tài khoản admin, mở khu vực quản trị blog, tạo bài viết mới với tiêu đề, nội dung, mô tả ngắn và slug, lưu nháp, xuất bản, rồi quay lại trang blog công khai để xác nhận bài viết xuất hiện đúng.

**Acceptance Scenarios**:

1. **Given** admin mở khu vực quản trị blog, **When** họ chọn tạo bài mới, **Then** hệ thống cung cấp trình soạn bài ngay trong website thay vì yêu cầu dùng công cụ ngoài.
2. **Given** admin đang soạn bài, **When** họ nhập đầy đủ thông tin nội dung và các trường mô tả phục vụ hiển thị tìm kiếm, **Then** hệ thống cho phép lưu nháp hoặc xuất bản theo trạng thái rõ ràng.
3. **Given** admin xuất bản một bài viết hợp lệ, **When** bài viết được phát hành, **Then** bài đó xuất hiện ở trang blog công khai với đường dẫn và thông tin mô tả phù hợp.
4. **Given** admin nhập dữ liệu chưa đủ để bài viết công khai, **When** họ cố xuất bản, **Then** hệ thống chặn hành động và giải thích trường nào còn thiếu.

---

### User Story 4 - Xem hồ sơ cá nhân, rating và gửi report khi cần (Priority: P4)

Một thành viên muốn xem trang cá nhân của mình hoặc của người khác, nhìn thấy rating người dùng như một tín hiệu tin cậy, và có nút report rõ ràng ở phần review hoặc hồ sơ khi phát hiện nội dung hay hành vi đáng ngờ. Trải nghiệm này giúp nền tảng củng cố niềm tin và cung cấp đường báo cáo trực tiếp tại đúng ngữ cảnh.

**Why this priority**: Rating và report là hai thành phần quan trọng của niềm tin cộng đồng. Nếu người dùng không thấy tín hiệu uy tín hoặc không biết cách báo cáo, trải nghiệm trao đổi sẽ kém an toàn.

**Independent Test**: Mở trang cá nhân có rating hiển thị, sau đó mở một review và một hồ sơ người dùng khác, bấm nút report ở mỗi nơi, gửi lý do báo cáo, và xác nhận báo cáo được ghi nhận.

**Acceptance Scenarios**:

1. **Given** người dùng mở trang cá nhân, **When** hồ sơ hiển thị, **Then** hệ thống thể hiện rating người dùng ở vị trí đủ rõ để đóng vai trò tín hiệu tin cậy.
2. **Given** người dùng đang xem một review công khai, **When** họ muốn báo cáo nội dung, **Then** nút report xuất hiện ngay tại ngữ cảnh review và mở luồng gửi báo cáo dễ hiểu.
3. **Given** người dùng đang xem hồ sơ của một thành viên khác, **When** họ muốn báo cáo tài khoản, **Then** nút report xuất hiện rõ ràng trong hồ sơ và cho phép gửi lý do báo cáo.
4. **Given** người dùng đã gửi báo cáo, **When** hệ thống ghi nhận thành công, **Then** họ nhận được phản hồi xác nhận thay vì phải đoán báo cáo đã được gửi hay chưa.

---

### User Story 5 - Nhận biết nội dung 18+ trong bookmark và trang trao đổi sách (Priority: P5)

Một thành viên cần nhận biết rõ nội dung 18+ ở các bề mặt có bookmark và trong trang trao đổi sách. Hệ thống phải hiển thị tag 18+ màu đỏ nhất quán và bổ sung thêm một bookmark trong trang trao đổi sách để người dùng hiểu rõ ngữ cảnh nội dung bị giới hạn độ tuổi.

**Why this priority**: Đây là phần mở rộng quan trọng của lớp cảnh báo nội dung. Nếu nhãn và bookmark không rõ ràng, người dùng có thể vô tình đi vào nội dung không phù hợp hoặc hiểu sai phạm vi nội dung.

**Independent Test**: Mở khu vực có bookmark và trang trao đổi sách, xác nhận mục 18+ được đánh dấu bằng tag đỏ, có thêm bookmark tương ứng trong trang trao đổi sách, và trạng thái hiển thị nhất quán với chính sách độ tuổi.

**Acceptance Scenarios**:

1. **Given** một nội dung hoặc mục điều hướng thuộc phạm vi 18+, **When** nó xuất hiện trong bề mặt có bookmark, **Then** hệ thống hiển thị tag 18+ màu đỏ rõ ràng và nhất quán.
2. **Given** người dùng mở trang trao đổi sách, **When** họ xem nhóm bookmark hiện có, **Then** hệ thống cung cấp thêm một bookmark dành cho nội dung hoặc khu vực cần phân biệt theo chính sách 18+.
3. **Given** người dùng không đủ điều kiện theo chính sách độ tuổi, **When** họ gặp bookmark hoặc mục 18+, **Then** hệ thống vẫn giữ tín hiệu cảnh báo phù hợp nhưng không dùng nó để làm lộ nội dung bị hạn chế ngoài chính sách hiện hành.

## Design Alignment *(mandatory for user-facing work)*

### Figma References

- **Primary design source**: Approved Bookflow design exports in `docs/design`
- **Screens covered by this spec**: Trang đăng nhập, luồng sau đăng nhập hỏi tuổi và đồng thuận chính sách, trang blog danh sách và chi tiết, khu vực quản trị blog, khu vực thông tin gói thành viên, trang cá nhân có rating, bề mặt report cho review và user profile, bookmark/tag 18+ trong các bề mặt liên quan và trang trao đổi sách
- **Approved deviations**: Các màn hình mới chưa có frame riêng phải kế thừa hệ thống phân cấp, khoảng cách, và nhịp nội dung từ thiết kế hiện có; phần gói thành viên phải bám cách trình bày của core value trên trang chủ thay vì tạo bố cục giá bán mới

### Responsive Expectations

- **Supported breakpoints**: Mobile, tablet, and desktop
- **Layout behavior**: Luồng đăng nhập và đồng thuận phải rõ tiến trình trên màn hình nhỏ; blog list/detail phải dễ đọc ở mọi breakpoint; khu vực gói thành viên phải giữ nhịp thẻ giống core value; trang cá nhân, report, và bookmark 18+ không được yêu cầu cuộn ngang để hiểu trạng thái
- **State coverage**: Trải nghiệm phải định nghĩa rõ trạng thái mặc định, loading, empty, error, success, disabled, blocked, draft, published, và reported nơi phù hợp

### Edge Cases

- Khi thành viên đóng luồng đồng thuận giữa chừng sau khi đã đăng nhập, hệ thống phải giữ họ ở cổng hoàn tất thay vì cho đi thẳng vào nền tảng
- Khi thành viên thay đổi khai báo tuổi hoặc hồ sơ thiếu dữ liệu tuổi, hệ thống phải áp dụng chính sách an toàn mặc định cho nội dung 18+
- Khi admin lưu bài blog ở trạng thái nháp nhưng chưa xuất bản, bài viết không được xuất hiện công khai
- Khi slug bài blog bị trùng hoặc dữ liệu SEO cơ bản chưa đầy đủ, hệ thống phải hướng admin sửa trước khi xuất bản
- Khi chưa có rating đáng tin cậy cho một người dùng, trang cá nhân vẫn phải hiển thị trạng thái rating dễ hiểu thay vì để trống gây nhầm lẫn
- Khi người dùng gửi report trùng lặp trong thời gian ngắn cho cùng một review hoặc hồ sơ, hệ thống phải xử lý để tránh spam báo cáo
- Khi nội dung 18+ được gắn tag ở bookmark hoặc trang trao đổi sách, giao diện không được dùng tag để vô tình lộ thêm chi tiết bị hạn chế cho người dùng không đủ điều kiện

## Requirements *(mandatory)*

### Functional Requirements

- **FR-000**: Tính năng PHẢI bảo toàn phạm vi trao đổi sách của Bookflow và KHÔNG ĐƯỢC mở rộng thành blog thương mại, bảng giá thương mại điện tử, hoặc mạng xã hội tổng quát ngoài những gì hỗ trợ trực tiếp cho trải nghiệm nội dung, thành viên, và an toàn cộng đồng.
- **FR-001**: Hệ thống PHẢI cung cấp trang đăng nhập làm điểm vào cho thành viên truy cập các khu vực yêu cầu xác thực.
- **FR-002**: Sau khi đăng nhập thành công, hệ thống PHẢI hỏi tuổi của thành viên trước khi cho tiếp tục nếu thông tin tuổi hoặc trạng thái đồng thuận bắt buộc chưa hoàn tất.
- **FR-003**: Hệ thống PHẢI cung cấp tab "Chính sách và quyền riêng tư" cùng ô tick "Tôi đồng ý" và chỉ ghi nhận hoàn tất khi thành viên xác nhận rõ ràng.
- **FR-004**: Hệ thống PHẢI cung cấp ít nhất các tab chính sách bình luận và chính sách trao đổi sách, mỗi tab có ô xác nhận "Đã đọc" độc lập.
- **FR-005**: Hệ thống PHẢI cung cấp chính sách độ tuổi giải thích rõ rằng người dùng dưới 18 tuổi không nên tiêu thụ văn hoá phẩm đồi trụy.
- **FR-006**: Hệ thống KHÔNG ĐƯỢC cho phép vượt qua cổng sau đăng nhập nếu các xác nhận bắt buộc chưa hoàn tất.
- **FR-007**: Hệ thống PHẢI cung cấp trang blog công khai với danh sách bài viết đã xuất bản và trang chi tiết bài viết.
- **FR-008**: Website PHẢI cho phép admin tự soạn, lưu nháp, chỉnh sửa, và xuất bản bài blog trực tiếp trong khu vực quản trị trên web.
- **FR-009**: Mỗi bài blog PHẢI có đủ thông tin tiêu đề, nội dung chính, đường dẫn công khai dễ đọc, và mô tả ngắn phù hợp cho hiển thị tìm kiếm trước khi được xuất bản công khai.
- **FR-010**: Hệ thống PHẢI hỗ trợ các trường nội dung cơ bản phục vụ SEO cho bài blog mà không buộc admin dùng quy trình ngoài hệ thống.
- **FR-011**: Hệ thống PHẢI cung cấp khu vực thông tin gói thành viên với cách trình bày thị giác bám theo phần core value ở trang chủ.
- **FR-012**: Thông tin gói thành viên PHẢI tập trung vào lợi ích, mô tả, và định vị gói thay vì chuyển thành luồng thanh toán hoặc checkout nếu chưa được phê duyệt riêng.
- **FR-013**: Hệ thống PHẢI cung cấp trang cá nhân cho thành viên.
- **FR-014**: Trang cá nhân PHẢI hiển thị rating người dùng như một tín hiệu tin cậy dễ nhận biết.
- **FR-015**: Hệ thống PHẢI cung cấp nút report cho review công khai.
- **FR-016**: Hệ thống PHẢI cung cấp nút report cho user profile.
- **FR-017**: Luồng report PHẢI cho phép người dùng gửi lý do báo cáo và nhận phản hồi xác nhận khi gửi thành công.
- **FR-018**: Hệ thống PHẢI xử lý báo cáo theo cách hạn chế spam hoặc gửi trùng lặp rõ ràng cho cùng một mục trong khoảng thời gian ngắn.
- **FR-019**: Hệ thống PHẢI hiển thị tag 18+ màu đỏ ở các bề mặt bookmark hoặc nhãn có liên quan đến nội dung giới hạn độ tuổi.
- **FR-020**: Trang trao đổi sách PHẢI có thêm một bookmark để phân biệt ngữ cảnh nội dung hoặc khu vực liên quan đến chính sách 18+.
- **FR-021**: Tag 18+ và bookmark liên quan PHẢI nhất quán với chính sách độ tuổi hiện hành và không được làm lộ thêm nội dung bị hạn chế cho người dùng không đủ điều kiện.
- **FR-022**: Tất cả nhãn, cảnh báo, nội dung chính sách, nút report, trạng thái blog, và thông tin gói thành viên PHẢI nhất quán với ngôn ngữ Tiếng Việt đang dùng trong Bookflow trừ khi phạm vi bản địa hoá được mở rộng sau.
- **FR-023**: Trải nghiệm PHẢI hỗ trợ đầy đủ các trạng thái loading, empty, error, success, blocked, draft, published, và reported ở những nơi phù hợp.

### Trust & Safety Requirements *(mandatory for exchange flows)*

- **TS-001**: Trang cá nhân và các bề mặt liên quan PHẢI thể hiện tối thiểu tín hiệu tin cậy từ rating người dùng để thành viên hiểu mình đang tương tác với ai.
- **TS-002**: Review và user profile PHẢI có đường báo cáo trực tiếp, rõ ràng, và dễ truy cập tại đúng ngữ cảnh nội dung.
- **TS-003**: Chính sách độ tuổi và cổng đồng thuận sau đăng nhập PHẢI hoạt động như lớp an toàn bắt buộc trước khi người dùng đi sâu vào các khu vực có thể chạm tới nội dung nhạy cảm.
- **TS-004**: Mọi nhãn 18+ PHẢI là tín hiệu cảnh báo rõ ràng cho người dùng đủ điều kiện và đồng thời không được gây rò rỉ nội dung cho người dùng không đủ điều kiện theo chính sách hiện hành.
- **TS-005**: Khu vực blog và gói thành viên PHẢI giữ đúng định vị sản phẩm Bookflow, không được tạo cảm giác là một trang bán hàng không kiểm soát hoặc một mạng nội dung thiếu đường báo cáo, cảnh báo, và tín hiệu tin cậy cơ bản.

### Key Entities *(include if feature involves data)*

- **Blog Post (Bài viết blog)**: Nội dung do admin soạn và quản lý trên website, có trạng thái nháp hoặc đã xuất bản, cùng thông tin mô tả công khai phục vụ hiển thị tìm kiếm
- **Membership Package (Gói thành viên)**: Gói thông tin mô tả lợi ích và định vị giá trị dành cho thành viên, được trình bày theo dạng thẻ nội dung giống core value
- **User Profile (Hồ sơ người dùng)**: Hồ sơ thành viên có thông tin cá nhân hiển thị công khai phù hợp, rating người dùng, và trạng thái cần thiết cho trải nghiệm tin cậy
- **Policy Acknowledgement (Xác nhận chính sách)**: Bản ghi cho biết người dùng đã đồng ý hoặc đã đọc các chính sách bắt buộc sau đăng nhập
- **Age Declaration (Khai báo tuổi)**: Dữ liệu tuổi hoặc nhóm tuổi do người dùng xác nhận để hệ thống áp dụng chính sách liên quan
- **Report Ticket (Phiếu báo cáo)**: Bản ghi báo cáo do người dùng gửi cho review hoặc user profile, gồm mục tiêu bị báo cáo, lý do, và trạng thái tiếp nhận
- **Age-Restricted Bookmark Marker (Dấu bookmark giới hạn độ tuổi)**: Nhãn hoặc mục điều hướng dùng để biểu thị nội dung 18+ trong bookmark và trang trao đổi sách

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-000**: Người dùng có thể hoàn tất hành trình chính của tính năng này theo luồng phù hợp với thiết kế đã phê duyệt trên các breakpoint được hỗ trợ.
- **SC-001**: 90% thành viên thử nghiệm có thể hoàn tất luồng sau đăng nhập gồm khai báo tuổi và xác nhận chính sách bắt buộc trong vòng 90 giây mà không cần trợ giúp ngoài luồng.
- **SC-002**: 85% người dùng thử nghiệm có thể tìm và mở một bài blog phù hợp từ trang blog công khai trong lần đầu sử dụng.
- **SC-003**: 90% quản trị viên thử nghiệm có thể tạo, lưu nháp, và xuất bản bài blog hợp lệ với thông tin công khai cơ bản trong vòng 5 phút.
- **SC-004**: 85% người dùng thử nghiệm có thể nhận biết rating người dùng và tìm thấy nút report trên review hoặc hồ sơ trong vòng 10 giây khi được yêu cầu.
- **SC-005**: 100% mục 18+ trong các kịch bản kiểm thử chuẩn dùng cùng tín hiệu tag đỏ nhất quán ở bookmark và bề mặt trao đổi sách, đồng thời không làm lộ thêm nội dung bị hạn chế cho người dùng không đủ điều kiện.
- **SC-006**: 80% người dùng thử nghiệm cho biết cách trình bày thông tin gói thành viên dễ quét và có nhịp nội dung gần với phần core value ở trang chủ.

## Assumptions

- Hệ thống xác thực hiện có của Bookflow sẽ được tái sử dụng cho trang đăng nhập và luồng sau đăng nhập
- Rating người dùng đã có hoặc có thể được suy ra từ tín hiệu tin cậy hiện hữu của nền tảng mà không cần định nghĩa một sản phẩm đánh giá mới ngoài phạm vi này
- Gói thành viên trong phạm vi feature này là nội dung giới thiệu và định vị giá trị, không bao gồm thanh toán hoặc quản lý hoá đơn
- Blog được xem là lớp nội dung hỗ trợ sản phẩm và cộng đồng Bookflow, không phải một nền tảng xuất bản độc lập
- Chính sách độ tuổi hiện hành tiếp tục áp dụng cho nội dung 18+ trong các bề mặt bookmark và trang trao đổi sách
