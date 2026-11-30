package com.sqljudge.ai.service;

import com.sqljudge.ai.client.CatalogProblem;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public final class ProblemMentions {

    private static final int MIN_DISTINCTIVE_WORDS = 3;
    private static final String PROBLEM_WORD = " bai ";
    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}+");
    private static final Pattern SEPARATORS = Pattern.compile("[^a-z0-9]+");
    private static final Pattern NUMBER =
            Pattern.compile("\\b(?:bai|problem)(?: tap| toan)?(?: so)? (\\d{1,5})\\b");

    private ProblemMentions() {}

    public static List<CatalogProblem> in(String text, List<CatalogProblem> catalog) {
        String normalizedText = normalize(text);
        Set<String> numbers =
                NUMBER.matcher(normalizedText)
                        .results()
                        .map(match -> match.group(1))
                        .collect(Collectors.toSet());
        return catalog.stream()
                .filter(
                        problem ->
                                numbers.contains(String.valueOf(problem.number()))
                                        || contains(normalizedText, problem.title())
                                        || contains(normalizedText, problem.slug()))
                .toList();
    }

    private static boolean contains(String normalizedText, String name) {
        String normalizedName = normalize(name);
        boolean isDistinctive = normalizedName.strip().split(" ").length >= MIN_DISTINCTIVE_WORDS;
        return normalizedText.contains(
                isDistinctive ? normalizedName : PROBLEM_WORD + normalizedName.stripLeading());
    }

    private static String normalize(String text) {
        String lowercase = text.toLowerCase(Locale.ROOT).replace('đ', 'd');
        String plain =
                DIACRITICS
                        .matcher(Normalizer.normalize(lowercase, Normalizer.Form.NFD))
                        .replaceAll("");
        return " " + SEPARATORS.matcher(plain).replaceAll(" ").strip() + " ";
    }
}
