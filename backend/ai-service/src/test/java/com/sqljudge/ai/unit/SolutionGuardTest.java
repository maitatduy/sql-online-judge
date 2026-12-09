package com.sqljudge.ai.unit;

import static org.assertj.core.api.Assertions.assertThat;

import com.sqljudge.ai.service.SolutionGuard;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class SolutionGuardTest {

    @Test
    @DisplayName("Khối code có cả SELECT và FROM bị coi là lời giải trọn vẹn")
    void fullQueryBlock_revealsSolution() {
        assertThat(SolutionGuard.revealsSolution("```sql\nselect name\nFROM users;\n```")).isTrue();
        assertThat(SolutionGuard.revealsSolution("```\nSELECT 1 FROM dual\n```")).isTrue();
    }

    @Test
    @DisplayName("Lời giải chia nhiều khối, không đóng khối, viết ngoài khối hoặc lệnh ghi bị chặn")
    void disguisedSolutions_revealSolution() {
        assertThat(
                        SolutionGuard.revealsSolution(
                                "```sql\nSELECT name\n```\nrồi\n```sql\nFROM users\n```"))
                .isTrue();
        assertThat(SolutionGuard.revealsSolution("```sql\nSELECT name\nFROM users")).isTrue();
        assertThat(SolutionGuard.revealsSolution("Dùng `SELECT name FROM users` nhé.")).isTrue();
        assertThat(SolutionGuard.revealsSolution("Đáp án:\nSELECT name\nFROM users;")).isTrue();
        assertThat(SolutionGuard.revealsSolution("```sql\nUPDATE users SET age = 1\n```")).isTrue();
        assertThat(SolutionGuard.revealsSolution("```sql\nDELETE FROM users\n```")).isTrue();
    }

    @Test
    @DisplayName("Giải thích từng từ khoá theo gạch đầu dòng không bị chặn")
    void keywordExplanations_areAllowed() {
        assertThat(
                        SolutionGuard.revealsSolution(
                                "- `SELECT`: chọn cột\n- `FROM`: chọn bảng\n- `GROUP BY`"))
                .isFalse();
    }

    @Test
    @DisplayName("Lời giải tách thành từng mệnh đề có cột, bảng, điều kiện cụ thể bị chặn")
    void solutionSplitIntoClauses_revealsSolution() {
        assertThat(
                        SolutionGuard.revealsSolution(
                                """
                                1. **SELECT**: `name`, `department_id`
                                2. **FROM**: `employees`
                                3. **WHERE**: `manager_id IS NULL AND department_id IS NOT NULL`
                                4. **ORDER BY**: `id ASC`
                                """))
                .isTrue();
        assertThat(
                        SolutionGuard.revealsSolution(
                                """
                                Bạn chỉ cần viết truy vấn `SELECT` cơ bản từ bảng `employees`:
                                - Dùng `WHERE` với hai điều kiện: `manager_id IS NULL`.
                                - Thêm `ORDER BY id ASC` ở cuối câu lệnh.
                                """))
                .isTrue();
        assertThat(
                        SolutionGuard.revealsSolution(
                                """
                                Để làm bài này, bạn cần truy vấn dữ liệu từ bảng `employees`:
                                1. Lọc dữ liệu: Dùng `WHERE` để chọn phòng ban có `department_id = 2`.
                                2. Chọn cột hiển thị: Chỉ chọn hai cột `name` và `salary`.
                                3. Sắp xếp: Dùng `ORDER BY` theo mã nhân viên, `id` tăng dần.
                                """))
                .isTrue();
    }

    @Test
    @DisplayName("Gợi ý một hai mệnh đề cụ thể cho bước đang vướng không bị chặn")
    void hintForOneStep_isAllowed() {
        assertThat(
                        SolutionGuard.revealsSolution(
                                """
                                Bạn cần lọc những nhân viên có `manager_id IS NULL`.
                                Sau đó sắp xếp theo `id`.
                                """))
                .isFalse();
        assertThat(
                        SolutionGuard.revealsSolution(
                                """
                                - `WHERE`: lọc dòng
                                - `GROUP BY`: nhóm dòng
                                - `ORDER BY`: sắp xếp, ví dụ `ASC` hoặc `DESC`
                                """))
                .isFalse();
    }

    @Test
    @DisplayName("Mệnh đề ngắn, chữ ngoài khối code hay từ ghép không bị chặn")
    void hintsAndProse_areAllowed() {
        assertThat(SolutionGuard.revealsSolution("```sql\nGROUP BY department_id\n```")).isFalse();
        assertThat(SolutionGuard.revealsSolution("Dùng SELECT ... FROM rồi GROUP BY.")).isFalse();
        assertThat(SolutionGuard.revealsSolution("```sql\nselected_from_x\n```")).isFalse();
        assertThat(SolutionGuard.revealsSolution("Không có code")).isFalse();
    }
}
