package com.sqljudge.judge.config;

public final class JudgeTopics {

    public static final String STUDIO_RUN_REQUESTED = "sqljudge.studio.run-requested";
    public static final String STUDIO_RUN_COMPLETED = "sqljudge.studio.run-completed";
    public static final String ANSWER_CHECK_REQUESTED = "sqljudge.studio.answer-check-requested";
    public static final String ANSWER_TESTCASE_CHECKED = "sqljudge.studio.answer-testcase-checked";
    public static final String SUBMISSION_CREATED = "sqljudge.submission.created";
    public static final String REJUDGE_REQUESTED = "sqljudge.submission.rejudge-requested";
    public static final String JUDGE_PROGRESS = "sqljudge.judge.progress";
    public static final String JUDGE_COMPLETED = "sqljudge.judge.completed";
    public static final String RUN_REQUESTED = "sqljudge.run.requested";
    public static final String RUN_COMPLETED = "sqljudge.run.completed";
    public static final String LESSON_RUN_REQUESTED = "sqljudge.lesson.run-requested";
    public static final String LESSON_RUN_COMPLETED = "sqljudge.lesson.run-completed";
    public static final String HEARTBEAT_SENT = "sqljudge.judge.heartbeat-sent";
    public static final String DEAD_LETTER_SUFFIX = ".dlt";

    private JudgeTopics() {}
}
