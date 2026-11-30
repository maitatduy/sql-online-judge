package com.sqljudge.ai.service;

import java.util.Locale;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public final class SolutionGuard {

    public static final String BLOCKED_REPLY =
            "Mình không đưa câu truy vấn hoàn chỉnh khi bạn chưa AC bài này. Hãy hỏi gợi ý cho"
                    + " bước bạn đang vướng, mình sẽ giúp từng phần nhé.";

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
                || PLAIN_QUERY.matcher(text).find();
    }
}
