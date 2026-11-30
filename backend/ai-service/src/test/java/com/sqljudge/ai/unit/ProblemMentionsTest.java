package com.sqljudge.ai.unit;

import static org.assertj.core.api.Assertions.assertThat;

import com.sqljudge.ai.client.CatalogProblem;
import com.sqljudge.ai.service.ProblemMentions;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class ProblemMentionsTest {

    private static final List<CatalogProblem> CATALOG =
            List.of(
                    problem(1, "Tổng lương mỗi phòng ban", "tong-luong-moi-phong-ban"),
                    problem(12, "Trưởng nhóm", "truong-nhom"),
                    problem(36, "Đắt hơn mọi phụ kiện", "dat-hon-moi-phu-kien"),
                    problem(63, "Khách hàng ở Hà Nội", "sprint-khach-hang-mot-thanh-pho"));

    @ParameterizedTest
    @DisplayName("Nhận ra bài theo số, tên có dấu hoặc không dấu, slug trong đường dẫn")
    @CsvSource({
        "Nội dung bài 12 là gì, 12",
        "giải bài tập số 1 giúp mình, 1",
        "Bài #36 làm sao, 36",
        "TỔNG LƯƠNG MỖI PHÒNG BAN yêu cầu gì, 1",
        "dat hon moi phu kien can gi, 36",
        "http://localhost:3000/problems/sprint-khach-hang-mot-thanh-pho, 63",
        "bài Trưởng nhóm hỏi gì, 12"
    })
    void in_mentionedProblem_isFound(String text, int number) {
        assertThat(ProblemMentions.in(text, CATALOG))
                .extracting(CatalogProblem::number)
                .containsExactly(number);
    }

    @ParameterizedTest
    @DisplayName("Không nhận nhầm số không phải số bài, số dài hơn và tên quá ngắn đứng riêng")
    @ValueSource(
            strings = {
                "LIMIT 12 nghĩa là gì",
                "bài 120",
                "lấy trưởng nhóm bằng self join thế nào",
                "có những bài tập nào"
            })
    void in_unrelatedText_findsNothing(String text) {
        assertThat(ProblemMentions.in(text, CATALOG)).isEmpty();
    }

    private static CatalogProblem problem(int number, String title, String slug) {
        return new CatalogProblem(UUID.randomUUID(), number, slug, title, "EASY", List.of(), false);
    }
}
