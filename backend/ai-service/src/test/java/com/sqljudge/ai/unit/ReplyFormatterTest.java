package com.sqljudge.ai.unit;

import static org.assertj.core.api.Assertions.assertThat;

import com.sqljudge.ai.service.ReplyFormatter;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ReplyFormatterTest {

    @Test
    @DisplayName("Bỏ icon, giữ nguyên chữ tiếng Việt và mũi tên")
    void format_icons_areRemoved() {
        assertThat(ReplyFormatter.format("## 🚀 Các bước\n✅ Lọc → gom nhóm 👍🏽"))
                .isEqualTo("## Các bước\nLọc → gom nhóm");
    }

    @Test
    @DisplayName("Phần chú thích trong ngoặc tròn thành phần sau dấu phẩy, kể cả khi chứa code")
    void format_asides_loseParentheses() {
        assertThat(
                        ReplyFormatter.format(
                                "**Bước 1 (Subquery):** lấy giá lớn nhất (dùng `MAX(price)`)."))
                .isEqualTo("**Bước 1, Subquery:** lấy giá lớn nhất, dùng `MAX(price)`.");
        assertThat(ReplyFormatter.format("Lấy giá lớn nhất (dùng MAX(price))"))
                .isEqualTo("Lấy giá lớn nhất, dùng MAX(price)");
        assertThat(ReplyFormatter.format("- (Gợi ý) dùng JOIN\n*(Thử lại nhé)*"))
                .isEqualTo("- Gợi ý dùng JOIN\n*Thử lại nhé*");
    }

    @Test
    @DisplayName("Ký tự đánh dấu nội bộ trong câu trả lời không gây lỗi")
    void format_internalMarkers_areIgnored() {
        assertThat(ReplyFormatter.format("9 `SELECT`")).isEqualTo("9 `SELECT`");
    }

    @Test
    @DisplayName("Giữ nguyên khối code, code trong dòng, tên hàm và đường link")
    void format_codeFunctionsAndLinks_areKept() {
        String reply =
                "Dùng `COUNT(*)` hoặc SUM(price):\n```sql\nWHERE id IN (1, 2) -- ✅ $1\n```\n"
                        + "[Tài liệu](https://example.com)";

        assertThat(ReplyFormatter.format(reply)).isEqualTo(reply);
    }
}
