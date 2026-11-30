package com.sqljudge.ai.service;

import com.sqljudge.ai.client.AcceptedCode;
import com.sqljudge.ai.client.ProblemContext;
import java.util.List;

record ProblemBrief(ProblemContext problem, List<AcceptedCode> acceptedCodes) {}
