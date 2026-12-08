package com.sqljudge.problem.service;

import com.sqljudge.problem.entity.Difficulty;
import com.sqljudge.problem.entity.ProblemStatus;
import com.sqljudge.problem.entity.ProblemVisibility;
import java.util.List;

public record AdminProblemSearch(
        ProblemStatus status,
        List<ProblemVisibility> visibilities,
        Difficulty difficulty,
        String tag,
        String keyword,
        String sort,
        Boolean hasEditorial) {}
