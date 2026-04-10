# Feature Specification: Xử lý logic nghiệp vụ cho trang web Bookflow

**Feature Branch**: `003-page-interactions`  
**Created**: 2026-04-11  
**Status**: Draft  
**Input**: User description: "Xử lý logic cho trang web"

## User Scenarios & Testing *(mandatory)*

### User Story 0 - Tìm sách gần vị trí hiện tại (Priority: P1)

Một thành viên muốn nhanh chóng tìm các đầu sách trao đổi gần vị trí hiện tại của mình. Họ cấp quyền truy cập vị trí hoặc nhập khu vực gần đúng, sau đó hệ thống ưu tiên sắp xếp kết quả theo khoảng cách gần nhất để tăng khả năng trao đổi thuận tiện.

**Why this priority**: Với luồng trao đổi sách trực tiếp, khoảng cách là yếu tố quan trọng ảnh hưởng đến khả năng chốt giao dịch. Nếu hệ thống không ưu tiên các đầu sách ở gần, tỷ lệ gửi yêu cầu hữu ích sẽ giảm.

**Independent Test**: Thành viên mở danh sách trao đổi, chọn tính năng dùng vị trí hiện tại, cấp quyền truy cập vị trí, và xác nhận danh sách trả về được ưu tiên theo khoảng cách gần nhất. Nếu từ chối quyền vị trí, thành viên vẫn có thể nhập khu vực gần đúng để tiếp tục tìm kiếm.

**Acceptance Scenarios**:

1. **Given** thành viên đang ở trang danh sách trao đổi và muốn tìm sách gần mình, **When** họ chọn dùng vị trí hiện tại và cấp quyền truy cập, **Then** hệ thống lấy vị trí hiện tại, tính khoảng cách tương đối tới các đầu sách phù hợp, và ưu tiên sắp xếp kết quả theo khoảng cách tăng dần.
2. **Given** thành viên từ chối quyền truy cập vị trí, **When** hệ thống không thể lấy geolocation từ trình duyệt, **Then** hệ thống cung cấp lựa chọn nhập khu vực gần đúng thủ công và vẫn cho phép sắp xếp ưu tiên theo khoảng cách ước lượng.
3. **Given** thành viên đã bật ưu tiên theo khoảng cách, **When** hai đầu sách có khoảng cách tương đương, **Then** hệ thống dùng tiêu chí phụ ổn định như độ liên quan tìm kiếm hoặc thời gian cập nhật để tránh thay đổi thứ tự bất thường.
4. **Given** thành viên không bật tính năng vị trí, **When** họ tiếp tục duyệt danh sách, **Then** hệ thống giữ nguyên hành vi tìm kiếm/lọc hiện tại và không tự động yêu cầu quyền vị trí.
5. **Given** thành viên đã cấp vị trí cho phiên làm việc hiện tại, **When** hệ thống trả kết quả, **Then** vị trí chính xác không bị hiển thị công khai cho thành viên khác và chỉ dùng cho việc xếp hạng khoảng cách.

### User Story 1 - Gửi yêu cầu trao đổi sách (Priority: P1)

Một thành viên đang xem chi tiết một đầu sách muốn trao đổi. Họ chọn cuốn sách của mình để đề xuất, nhập địa điểm hẹn và lời nhắn, sau đó gửi yêu cầu trao đổi. Hệ thống xác thực dữ liệu, lưu trữ yêu cầu, và cập nhật trạng thái phù hợp cho cả hai bên.

**Why this priority**: Đây là hành động cốt lõi nhất của sản phẩm — biến việc duyệt sách thành một cuộc trao đổi thật sự. Nếu backend không xử lý được yêu cầu, toàn bộ giá trị sản phẩm chưa được hiện thực hoá.

**Independent Test**: Gửi yêu cầu trao đổi hợp lệ qua hệ thống, xác nhận yêu cầu được lưu trữ với trạng thái "Đang chờ" và xuất hiện trong danh sách yêu cầu đã gửi của người gửi cũng như danh sách nhận được của chủ sách.

**Acceptance Scenarios**:

1. **Given** thành viên đã chọn sách đề xuất và đầu sách mục tiêu đang khả dụng, **When** hệ thống nhận yêu cầu trao đổi, **Then** hệ thống xác thực dữ liệu đầu vào (sách tồn tại, sách khả dụng, người gửi không phải chủ sách), lưu yêu cầu với trạng thái "pending", và trả về xác nhận thành công.
2. **Given** thành viên gửi yêu cầu cho đầu sách đã hết khả dụng (đã trao đổi hoặc đang trong giao dịch khác), **When** hệ thống xử lý yêu cầu, **Then** hệ thống từ chối với lỗi rõ ràng giải thích sách không còn khả dụng.
3. **Given** thành viên gửi yêu cầu cho đầu sách của chính mình, **When** hệ thống xử lý yêu cầu, **Then** hệ thống từ chối với lỗi nghiệp vụ.
4. **Given** thành viên gửi yêu cầu trùng lặp (cùng sách yêu cầu, cùng người nhận, đã có yêu cầu "pending"), **When** hệ thống xử lý, **Then** hệ thống từ chối và thông báo đã tồn tại yêu cầu tương tự.
5. **Given** thành viên gửi yêu cầu nhưng không chọn sách đề xuất hoặc thiếu trường bắt buộc, **When** hệ thống xử lý, **Then** hệ thống trả về lỗi xác thực cụ thể cho từng trường.

---

### User Story 2 - Phản hồi yêu cầu trao đổi (Priority: P2)

Chủ sách nhận được yêu cầu trao đổi và quyết định chấp nhận hoặc từ chối. Hệ thống cập nhật trạng thái yêu cầu, xử lý hậu quả nghiệp vụ (vô hiệu hoá các yêu cầu xung đột, cập nhật trạng thái sách), và thông báo cho các bên liên quan.

**Why this priority**: Hoàn tất vòng trao đổi yêu cầu hai chiều là bước tiếp theo để sản phẩm vận hành thực tế. Backend phải đảm bảo tính toàn vẹn dữ liệu khi chuyển trạng thái.

**Independent Test**: Chấp nhận một yêu cầu đang chờ, xác nhận trạng thái yêu cầu cập nhật đúng, trạng thái sách thay đổi, và các yêu cầu xung đột được xử lý tự động.

**Acceptance Scenarios**:

1. **Given** chủ sách có yêu cầu đang chờ, **When** họ chấp nhận yêu cầu, **Then** hệ thống chuyển trạng thái yêu cầu sang "accepted", cập nhật trạng thái đầu sách sang "pending" (đang trong giao dịch), và thông báo cho người gửi.
2. **Given** chủ sách có yêu cầu đang chờ, **When** họ từ chối yêu cầu, **Then** hệ thống chuyển trạng thái yêu cầu sang "rejected" mà không thay đổi trạng thái sách.
3. **Given** một yêu cầu vừa được chấp nhận cho một đầu sách, **When** hệ thống xử lý xong, **Then** tất cả các yêu cầu "pending" khác cho cùng đầu sách PHẢI tự động chuyển sang "expired" và thông báo cho những người gửi tương ứng.
4. **Given** yêu cầu đã ở trạng thái cuối (accepted, rejected, expired, completed), **When** có ai cố thay đổi trạng thái, **Then** hệ thống từ chối hành động vì trạng thái không hợp lệ.
5. **Given** người thực hiện hành động không phải chủ sách (recipientId), **When** họ cố chấp nhận hoặc từ chối, **Then** hệ thống từ chối với lỗi quyền truy cập.

---

### User Story 3 - Gửi và nhận tin nhắn trong cuộc trao đổi (Priority: P3)

Hai thành viên đang trong quá trình trao đổi muốn liên lạc qua hệ thống chat. Hệ thống lưu trữ, phân phối tin nhắn, và duy trì ngữ cảnh trao đổi gắn liền với mỗi cuộc trò chuyện.

**Why this priority**: Chat giúp hai bên phối hợp chi tiết trao đổi (thời gian, địa điểm, xác nhận) — yếu tố cần thiết để hoàn tất giao dịch an toàn.

**Independent Test**: Gửi tin nhắn trong một chat thread, xác nhận tin nhắn được lưu, gắn đúng thread, và đối tác có thể truy xuất tin nhắn đó.

**Acceptance Scenarios**:

1. **Given** thành viên gửi tin nhắn trong chat thread hợp lệ, **When** hệ thống xử lý, **Then** tin nhắn được lưu với trạng thái "sent", gắn đúng threadId và senderId, và cập nhật lastMessageAt của thread.
2. **Given** thành viên gửi tin nhắn vào thread mà họ không phải là participant, **When** hệ thống xử lý, **Then** hệ thống từ chối với lỗi quyền truy cập.
3. **Given** thành viên gửi tin nhắn rỗng hoặc vượt quá giới hạn ký tự, **When** hệ thống xử lý, **Then** hệ thống trả về lỗi xác thực.
4. **Given** một yêu cầu trao đổi được chấp nhận, **When** chưa có chat thread cho cặp thành viên này, **Then** hệ thống tự động tạo chat thread mới với ngữ cảnh trao đổi (contextLabel) liên kết với yêu cầu trao đổi.
5. **Given** thành viên truy xuất lịch sử chat, **When** hệ thống trả về danh sách tin nhắn, **Then** tin nhắn được sắp xếp theo thời gian gửi và bao gồm trạng thái gửi (sent, read, failed).

---

### User Story 4 - Viết và đăng đánh giá sách (Priority: P4)

Một thành viên đã hoàn tất trao đổi muốn chia sẻ cảm nhận về cuốn sách. Hệ thống xác thực nội dung, lưu trữ đánh giá, cập nhật điểm trung bình của sách, và hiển thị trong bảng tin cộng đồng.

**Why this priority**: Đánh giá xây dựng niềm tin trong cộng đồng. Backend cần đảm bảo tính chính xác của dữ liệu đánh giá và cập nhật các chỉ số liên quan.

**Independent Test**: Đăng đánh giá hợp lệ, xác nhận đánh giá được lưu và điểm trung bình của sách được tính lại đúng.

**Acceptance Scenarios**:

1. **Given** thành viên gửi đánh giá hợp lệ (điểm số 1-5, nội dung đủ dài), **When** hệ thống xử lý, **Then** đánh giá được lưu, ratingSnapshot của đầu sách được tính lại, và đánh giá xuất hiện trong bảng tin.
2. **Given** thành viên gửi đánh giá thiếu trường bắt buộc (điểm số hoặc nội dung), **When** hệ thống xử lý, **Then** hệ thống trả về lỗi xác thực cụ thể cho từng trường.
3. **Given** nội dung đánh giá vượt quá giới hạn (dưới 20 hoặc trên 2000 ký tự), **When** hệ thống xử lý, **Then** hệ thống từ chối với thông báo giới hạn.
4. **Given** thành viên cố đăng đánh giá trùng lặp cho cùng một cuốn sách, **When** hệ thống xử lý, **Then** hệ thống từ chối và thông báo đã tồn tại đánh giá trước đó.

---

### User Story 5 - Tương tác với đánh giá của cộng đồng (Priority: P5)

Một thành viên đọc đánh giá từ người khác và muốn bày tỏ sự đồng tình bằng cách thích đánh giá đó.

**Why this priority**: Tương tác cộng đồng tăng giá trị nội dung đánh giá nhưng không phải yếu tố bắt buộc cho vòng trao đổi hoạt động.

**Independent Test**: Thích một đánh giá, xác nhận số lượt thích tăng lên và trạng thái thích được lưu cho thành viên đó.

**Acceptance Scenarios**:

1. **Given** thành viên thích một đánh giá, **When** hệ thống xử lý, **Then** likeCount tăng lên 1 và hệ thống ghi nhận mối liên kết giữa thành viên và đánh giá để tránh thích trùng lặp.
2. **Given** thành viên đã thích một đánh giá, **When** họ bỏ thích, **Then** likeCount giảm 1 và mối liên kết được xoá.
3. **Given** thành viên cố thích một đánh giá đã thích rồi, **When** hệ thống xử lý, **Then** hệ thống xử lý như hành động bỏ thích (toggle) thay vì tạo lỗi.

## Edge Cases

- Khi trình duyệt chặn geolocation sau nhiều lần từ chối, hệ thống phải phát hiện trạng thái bị chặn và hướng người dùng sang nhập khu vực thủ công thay vì tiếp tục yêu cầu quyền vị trí
- Khi vị trí hiện tại không thể xác định đủ chính xác, hệ thống phải hạ cấp sang sắp xếp theo khu vực gần đúng thay vì trả lỗi toàn bộ trang
- Khi một đầu sách không có đủ dữ liệu vị trí để tính khoảng cách, hệ thống vẫn phải giữ đầu sách trong danh sách nhưng xếp sau các kết quả có thể tính khoảng cách
- Khi thành viên gửi yêu cầu trao đổi nhưng đầu sách vừa được chấp nhận bởi yêu cầu khác (race condition), hệ thống phải xử lý xung đột dữ liệu an toàn và trả lỗi rõ ràng thay vì tạo yêu cầu "treo"
- Khi hai chủ sách đồng thời chấp nhận hai yêu cầu khác nhau cho cùng một đầu sách, hệ thống phải đảm bảo chỉ có đúng một yêu cầu được chấp nhận (serialization)
- Khi thành viên gửi nhiều hành động cùng lúc (nhấn nhanh nhiều lần), hệ thống phải xử lý idempotent — cùng hành động gửi nhiều lần chỉ tạo ra một kết quả
- Khi yêu cầu trao đổi quá hạn (không có phản hồi trong thời gian quy định), hệ thống phải tự động chuyển sang trạng thái "expired"
- Khi thành viên bị vô hiệu hoá tài khoản, tất cả yêu cầu đang chờ của họ phải được xử lý phù hợp
- Khi nội dung đánh giá hoặc tin nhắn chứa ký tự đặc biệt, hệ thống phải lưu trữ và trả về chính xác mà không bị lỗi encoding

## Requirements *(mandatory)*

### Functional Requirements

- **FR-000**: Tính năng PHẢI bảo toàn phạm vi trao đổi sách của Bookflow và KHÔNG ĐƯỢC đưa vào hành vi mua bán hoặc thương mại điện tử trừ khi được phê duyệt rõ ràng.
- **FR-001**: Hệ thống PHẢI hỗ trợ thành viên cung cấp vị trí khám phá theo hai cách: cấp quyền geolocation từ trình duyệt hoặc nhập khu vực gần đúng thủ công khi không muốn/chưa thể cấp quyền.
- **FR-002**: Hệ thống PHẢI chỉ yêu cầu quyền truy cập vị trí sau khi thành viên chủ động chọn tính năng tìm sách gần mình; KHÔNG ĐƯỢC tự động yêu cầu quyền khi tải trang.
- **FR-003**: Khi có dữ liệu vị trí hợp lệ, hệ thống PHẢI ưu tiên sắp xếp danh sách đầu sách theo khoảng cách gần nhất trước, sau đó mới áp dụng tiêu chí phụ ổn định.
- **FR-004**: Hệ thống PHẢI cho phép tiếp tục tìm kiếm/lọc nếu thành viên từ chối quyền vị trí, với hành vi fallback sang khu vực gần đúng hoặc thứ tự mặc định hiện có.
- **FR-005**: Hệ thống PHẢI tính và trả về thông tin khoảng cách đủ để frontend hiển thị/xếp hạng, nhưng KHÔNG ĐƯỢC công khai toạ độ chính xác của người dùng hoặc chủ sách.
- **FR-006**: Hệ thống PHẢI xác thực toàn bộ dữ liệu đầu vào khi tạo yêu cầu trao đổi: sách đề xuất tồn tại và thuộc sở hữu của người gửi, sách mục tiêu đang khả dụng, người gửi không phải chủ sách mục tiêu.
- **FR-007**: Hệ thống PHẢI ngăn chặn yêu cầu trùng lặp — nếu đã tồn tại yêu cầu "pending" với cùng người gửi, người nhận, và sách mục tiêu, yêu cầu mới PHẢI bị từ chối.
- **FR-008**: Hệ thống PHẢI thực thi luồng chuyển trạng thái yêu cầu trao đổi: pending → accepted | rejected | expired; accepted → completed. Mọi chuyển trạng thái không hợp lệ PHẢI bị từ chối.
- **FR-009**: Khi yêu cầu được chấp nhận, hệ thống PHẢI cập nhật trạng thái đầu sách mục tiêu sang "pending" và tự động chuyển tất cả yêu cầu "pending" khác cho cùng đầu sách sang "expired".
- **FR-010**: Hệ thống PHẢI kiểm tra quyền truy cập: chỉ chủ sách (recipientId) được phép chấp nhận hoặc từ chối yêu cầu; chỉ participant của thread được phép gửi và đọc tin nhắn.
- **FR-011**: Hệ thống PHẢI tự động tạo chat thread mới khi yêu cầu trao đổi được chấp nhận, với contextLabel liên kết đến yêu cầu trao đổi tương ứng.
- **FR-012**: Hệ thống PHẢI lưu trữ tin nhắn chat với đầy đủ metadata: threadId, senderId, body, sentAt, deliveryState. Tin nhắn PHẢI được trả về theo thứ tự thời gian.
- **FR-013**: Hệ thống PHẢI xác thực nội dung tin nhắn: không rỗng, không vượt quá giới hạn ký tự cho phép.
- **FR-014**: Hệ thống PHẢI xác thực đánh giá: điểm số từ 1 đến 5, nội dung từ 20 đến 2000 ký tự, không cho phép đánh giá trùng lặp cùng thành viên cho cùng một cuốn sách.
- **FR-015**: Sau khi đánh giá được lưu, hệ thống PHẢI tính lại ratingSnapshot của đầu sách dựa trên trung bình tất cả đánh giá.
- **FR-016**: Hệ thống PHẢI hỗ trợ thích/bỏ thích đánh giá theo cơ chế toggle và duy trì likeCount chính xác.
- **FR-017**: Mọi hành động thay đổi dữ liệu PHẢI xử lý idempotent — cùng một yêu cầu gửi nhiều lần chỉ tạo ra một kết quả.
- **FR-018**: Hệ thống PHẢI tự động chuyển yêu cầu trao đổi sang "expired" nếu không có phản hồi trong vòng 7 ngày kể từ ngày tạo.

### Trust & Safety Requirements *(mandatory for exchange flows)*

- **TS-001**: Hệ thống PHẢI cung cấp thông tin tin cậy của chủ sách (huy hiệu xác minh, số trao đổi hoàn tất, điểm đánh giá trung bình) khi trả về dữ liệu chi tiết sách.
- **TS-002**: Hệ thống PHẢI giới hạn tốc độ gửi yêu cầu trao đổi: tối đa 10 yêu cầu mới mỗi ngày cho mỗi thành viên để ngăn chặn spam.
- **TS-003**: Hệ thống PHẢI giới hạn tốc độ gửi tin nhắn chat để ngăn chặn spam tin nhắn.
- **TS-004**: Đánh giá mới PHẢI đi qua bước kiểm tra nội dung cơ bản (độ dài tối thiểu, không hoàn toàn trống hoặc chỉ chứa ký tự đặc biệt) trước khi được lưu.
- **TS-005**: Hệ thống PHẢI ghi log các hành động quan trọng (tạo yêu cầu, chấp nhận/từ chối, gửi tin nhắn) để hỗ trợ kiểm tra và xử lý tranh chấp.
- **TS-006**: Hệ thống PHẢI tối thiểu hoá dữ liệu vị trí được lưu trữ: ưu tiên khu vực gần đúng hoặc dữ liệu khoảng cách đã rút gọn, và KHÔNG ĐƯỢC lưu/chia sẻ toạ độ chính xác lâu dài nếu không có lý do bắt buộc.
- **TS-007**: Hệ thống PHẢI cho phép thành viên sử dụng chức năng tìm kiếm gần mình mà không buộc phải công khai vị trí chính xác cho các thành viên khác.

### Key Entities

- **Discovery Location Preference (Vị trí khám phá)**: Dữ liệu vị trí tạm thời hoặc gần đúng do thành viên cung cấp để hệ thống tính khoảng cách và ưu tiên sắp xếp kết quả tìm kiếm
- **Exchange Request (Yêu cầu trao đổi)**: Bản ghi liên kết giữa người gửi (requesterId), người nhận (recipientId), sách được yêu cầu (requestedBookId), danh sách sách đề xuất (offeredBookIds), trạng thái (pending → accepted | rejected | expired → completed), địa điểm hẹn (locationLabel), lời nhắn (message), và thời gian tạo/cập nhật
- **Chat Thread (Cuộc trò chuyện)**: Kênh liên lạc giữa hai thành viên (participantIds), gắn với yêu cầu trao đổi (exchangeRequestId), bao gồm nhãn ngữ cảnh (contextLabel), số tin nhắn chưa đọc (unreadCount), và thời gian tin nhắn cuối (lastMessageAt)
- **Chat Message (Tin nhắn)**: Một tin nhắn thuộc về chat thread, bao gồm người gửi (senderId), nội dung (body), thời gian gửi (sentAt), và trạng thái gửi (sending → sent → read | failed)
- **Review Entry (Đánh giá)**: Bản ghi đánh giá do thành viên viết về một cuốn sách, gồm điểm số (rating 1-5), tiêu đề tuỳ chọn (headline), nội dung (body), số lượt thích (likeCount), số bình luận (commentCount), và thời gian tạo
- **Review Like (Lượt thích)**: Bản ghi liên kết giữa thành viên và đánh giá, đảm bảo mỗi thành viên chỉ thích một đánh giá tối đa một lần
- **Book Listing (Đầu sách)**: Đầu sách được đăng tải để trao đổi, với trạng thái khả dụng (available → pending → exchanged) thay đổi theo vòng đời yêu cầu trao đổi, và điểm đánh giá trung bình (ratingSnapshot) được tính lại khi có đánh giá mới

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-000**: 85% người dùng thử nghiệm có thể bật tìm kiếm gần mình hoặc nhập khu vực gần đúng thành công trong lần đầu sử dụng mà không cần hướng dẫn ngoài luồng.
- **SC-001**: Khi thành viên bật ưu tiên theo khoảng cách, các đầu sách có dữ liệu vị trí hợp lệ được xếp trước các đầu sách xa hơn trong mọi kịch bản thử nghiệm chuẩn.
- **SC-002**: Thành viên có thể hoàn tất hành trình gửi yêu cầu trao đổi từ đầu đến cuối (gửi → chấp nhận/từ chối → hoàn tất).
- **SC-003**: 90% người dùng thử nghiệm có thể gửi thành công yêu cầu trao đổi lần đầu tiên mà không gặp lỗi hệ thống, trong vòng 2 phút.
- **SC-004**: 85% chủ sách trong thử nghiệm có thể chấp nhận hoặc từ chối yêu cầu trong vòng 30 giây kể từ khi mở chi tiết yêu cầu.
- **SC-005**: Tin nhắn gửi qua chat được lưu trữ và có thể truy xuất bởi đối tác trong vòng 3 giây (điều kiện kết nối ổn định).
- **SC-006**: 80% người dùng thử nghiệm có thể viết và đăng đánh giá thành công lần đầu mà không gặp lỗi xác thực không mong muốn.
- **SC-007**: Không xảy ra dữ liệu không nhất quán (yêu cầu trùng lặp, nhiều yêu cầu cùng được chấp nhận cho một sách, like trùng) trong bất kỳ kịch bản thử nghiệm nào bao gồm hành động đồng thời.
- **SC-008**: Yêu cầu trao đổi quá hạn (không phản hồi trong 7 ngày) được tự động chuyển sang "expired" với tỷ lệ chính xác 100%.

## Assumptions

- Giao diện frontend hiện tại (002-bookflow-ui) đã hoàn thiện; feature này tập trung vào logic nghiệp vụ phía backend và kết nối dữ liệu
- Dữ liệu hiện đang sử dụng fixture tĩnh trên frontend; feature này sẽ xây dựng logic xử lý thật để thay thế fixture, bắt đầu bằng lớp xử lý dữ liệu cục bộ trước khi mở rộng ra API từ xa nếu cần
- Thành viên đã đăng nhập (giả định currentUser); luồng đăng ký và xác thực nằm ngoài phạm vi feature này
- Giới hạn rate limit sẽ sử dụng mặc định hợp lý (10 yêu cầu/ngày, giới hạn tin nhắn hợp lý) có thể điều chỉnh sau
- Vị trí dùng cho khám phá sách được xem là dữ liệu phiên làm việc hoặc dữ liệu gần đúng; không mặc định lưu toạ độ chính xác lâu dài
- Đánh giá có giới hạn nội dung: tối thiểu 20 ký tự, tối đa 2000 ký tự
- Thời hạn tự động hết hạn yêu cầu trao đổi: 7 ngày kể từ ngày tạo
- Ngôn ngữ giao diện là Tiếng Việt; các thông báo lỗi và xác nhận trả về cho người dùng PHẢI bằng Tiếng Việt
