package com.sqljudge.ai.service;

import java.util.EnumSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public final class SolutionGuard {

    public static final String BLOCKED_REPLY =
            "Mình không đưa câu truy vấn hoàn chỉnh khi bạn chưa AC bài này. Hãy hỏi gợi ý cho"
                    + " bước bạn đang vướng, mình sẽ giúp từng phần nhé.";

    private static final int MAX_CONCRETE_CLAUSES = 2;

    private static final Pattern CODE_BLOCK =
            Pattern.compile("```[^\\n]*\\n([\\s\\S]*?)(?:```|\\z)");
    private static final Pattern SELECT = Pattern.compile("\\bselect\\b");
    private static final Pattern FROM = Pattern.compile("\\bfrom\\b");
    private static final Pattern WRITE =
            Pattern.compile(
                    "\\binsert\\s+into\\b|\\bdelete\\s+from\\b|\\bupdate\\b[\\s\\S]*?\\bset\\b");
    private static final Pattern INLINE_QUERY =
            Pattern.compile("`\\s*(?:select|with)\\b[^`]*\\bfrom\\s+[\\w\"\\[(][^`]*`");
    private static final Pattern PLAIN_QUERY =
            Pattern.compile("(?m)^\\W*(?:select|with)\\s[^`]{1,2000}?\\bfrom\\s+[\\w\"\\[(]");
    private static final Pattern INLINE_CODE = Pattern.compile("`([^`\\n]+)`");
    private static final Pattern WORD = Pattern.compile("[\\p{L}_][\\p{L}\\p{N}_]*|\\d+|'");
    private static final Pattern CONDITION =
            Pattern.compile(
                    "[=<>]|\\bis\\s+(?:not\\s+)?null\\b|\\blike\\b|\\bbetween\\b|\\bin\\s*\\(");
    private static final Set<String> SQL_KEYWORDS =
            Set.of(
                    "select",
                    "from",
                    "where",
                    "and",
                    "or",
                    "not",
                    "null",
                    "is",
                    "in",
                    "like",
                    "between",
                    "join",
                    "inner",
                    "left",
                    "right",
                    "outer",
                    "on",
                    "group",
                    "by",
                    "having",
                    "order",
                    "asc",
                    "desc",
                    "limit",
                    "as",
                    "distinct",
                    "count",
                    "sum",
                    "avg",
                    "min",
                    "max",
                    "case",
                    "when",
                    "then",
                    "else",
                    "end",
                    "with");

    private SolutionGuard() {}

    public static boolean revealsSolution(String reply) {
        String text = reply.toLowerCase(Locale.ROOT);
        String code =
                CODE_BLOCK
                        .matcher(text)
                        .results()
                        .map(block -> block.group(1))
                        .collect(Collectors.joining("\n"));
        boolean isFullSelect = SELECT.matcher(code).find() && FROM.matcher(code).find();
        return isFullSelect
                || WRITE.matcher(code).find()
                || INLINE_QUERY.matcher(text).find()
                || PLAIN_QUERY.matcher(text).find()
                || concreteClausesIn(text).size() > MAX_CONCRETE_CLAUSES;
    }

    private static Set<Clause> concreteClausesIn(String text) {
        Set<Clause> clauses = EnumSet.noneOf(Clause.class);
        for (String line : text.split("\\n")) {
            String snippets =
                    INLINE_CODE
                            .matcher(line)
                            .results()
                            .map(snippet -> snippet.group(1))
                            .collect(Collectors.joining(" "));
            if (!hasConcreteValue(snippets)) {
                continue;
            }
            for (Clause clause : Clause.values()) {
                if (clause.isNamedIn(line)) {
                    clauses.add(clause);
                }
            }
            if (CONDITION.matcher(snippets).find()) {
                clauses.add(Clause.WHERE);
            }
        }
        return clauses;
    }

    private static boolean hasConcreteValue(String snippets) {
        return WORD.matcher(snippets)
                .results()
                .anyMatch(word -> !SQL_KEYWORDS.contains(word.group()));
    }

    private enum Clause {
        SELECT("\\bselect\\b|chọn (?:các |hai |ba )?cột|hiển thị (?:các )?cột"),
        FROM("\\bfrom\\b|từ bảng|trong bảng"),
        WHERE("\\bwhere\\b|lọc"),
        JOIN("\\bjoin\\b|nối bảng"),
        GROUP_BY("\\bgroup\\s+by\\b|nhóm theo"),
        HAVING("\\bhaving\\b"),
        ORDER_BY("\\border\\s+by\\b|sắp xếp");

        private final Pattern name;

        Clause(String name) {
            this.name = Pattern.compile(name);
        }

        boolean isNamedIn(String line) {
            return name.matcher(line).find();
        }
    }
}
