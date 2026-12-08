package com.sqljudge.problem.entity;

import java.util.Set;

public enum ProblemVisibility {
    PUBLIC,
    CONTEST_ONLY,
    HIDDEN;

    public static final Set<ProblemVisibility> CONTEST_CANDIDATES = Set.of(CONTEST_ONLY, HIDDEN);
}
