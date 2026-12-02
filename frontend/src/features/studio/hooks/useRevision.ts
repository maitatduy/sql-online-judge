import { useMutation, useQueryClient } from "@tanstack/react-query";

import { studioApi } from "../api";
import type { StudioProblem } from "../types";
import { problemAnswerQueryKey } from "./useProblemAnswer";
import { studioProblemQueryKey } from "./useStudioProblem";

function useRefreshRevision(problemId: string) {
    const queryClient = useQueryClient();
    return () => {
        void queryClient.invalidateQueries({ queryKey: problemAnswerQueryKey(problemId) });
        void queryClient.invalidateQueries({ queryKey: ["studio-answer-check", problemId] });
        void queryClient.invalidateQueries({ queryKey: ["studio-problems"] });
    };
}

export function useStartRevision(problemId: string) {
    const queryClient = useQueryClient();
    const refresh = useRefreshRevision(problemId);
    return useMutation({
        mutationFn: () => studioApi.startRevision(problemId),
        onSuccess: (problem: StudioProblem) => {
            queryClient.setQueryData(studioProblemQueryKey(problemId), problem);
            refresh();
        },
    });
}

export function useDiscardRevision(problemId: string) {
    const queryClient = useQueryClient();
    const refresh = useRefreshRevision(problemId);
    return useMutation({
        mutationFn: () => studioApi.discardRevision(problemId),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: studioProblemQueryKey(problemId) });
            refresh();
        },
    });
}
