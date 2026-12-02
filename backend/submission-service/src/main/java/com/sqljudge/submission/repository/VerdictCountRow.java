package com.sqljudge.submission.repository;

import com.sqljudge.submission.entity.Verdict;

public interface VerdictCountRow {

    Verdict getVerdict();

    Long getCount();
}
