package com.sqljudge.ai.service;

import java.util.List;
import java.util.regex.MatchResult;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class ReplyFormatter {

    private static final String PARENTHESES = "\\((?=\\S)((?:[^()\\n]|\\([^()\\n]*\\))*)\\)";
    private static final Pattern CODE = Pattern.compile("```[\\s\\S]*?(?:```|\\z)|`[^`\\n]+`");
    private static final Pattern MASK = Pattern.compile("\\uE000(\\d+)\\uE001");
    private static final Pattern MASK_MARKERS = Pattern.compile("[\uE000\uE001]");
    private static final Pattern ICON =
            Pattern.compile(
                    "[\\x{1F000}-\\x{1FAFF}\\x{2600}-\\x{27BF}\\x{2B00}-\\x{2BFF}"
                            + "\\x{FE0F}\\x{200D}\\x{20E3}]+[ \\t]?");
    private static final Pattern LEADING_PARENTHESES =
            Pattern.compile("(?m)^([ \\t]*(?:(?:[-*+>]|#+|\\d+\\.)[ \\t]+)?)" + PARENTHESES);
    private static final Pattern ASIDE =
            Pattern.compile("(?<=[\\p{L}\\p{N}\\uE001*_\"%])[ \\t]+" + PARENTHESES);
    private static final Pattern OTHER_PARENTHESES =
            Pattern.compile("(?<![\\p{L}\\p{N}_\\]\\uE001])" + PARENTHESES);

    private ReplyFormatter() {}

    public static String format(String rawReply) {
        String reply = MASK_MARKERS.matcher(rawReply).replaceAll("");
        List<String> codes = CODE.matcher(reply).results().map(MatchResult::group).toList();
        String prose = mask(reply);
        prose = ICON.matcher(prose).replaceAll("");
        prose = LEADING_PARENTHESES.matcher(prose).replaceAll("$1$2");
        prose = ASIDE.matcher(prose).replaceAll(", $1");
        prose = OTHER_PARENTHESES.matcher(prose).replaceAll("$1");
        return unmask(prose, codes).strip();
    }

    private static String mask(String reply) {
        int[] index = {0};
        return CODE.matcher(reply).replaceAll(match -> "\uE000" + index[0]++ + "\uE001");
    }

    private static String unmask(String prose, List<String> codes) {
        return MASK.matcher(prose)
                .replaceAll(
                        match ->
                                Matcher.quoteReplacement(
                                        codes.get(Integer.parseInt(match.group(1)))));
    }
}
