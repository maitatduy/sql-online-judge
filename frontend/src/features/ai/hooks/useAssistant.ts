import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { aiApi } from "../api";
import type { ConversationDetail, ConversationPage, MessageExchange } from "../types";

const AI_KEY = ["ai"] as const;

const conversationsQuery = queryOptions({
    queryKey: [...AI_KEY, "conversations"],
    queryFn: ({ signal }) => aiApi.conversations(signal),
    retry: false,
});

export function useAiQuota(isEnabled: boolean) {
    return useQuery({
        queryKey: [...AI_KEY, "quota"],
        queryFn: ({ signal }) => aiApi.quota(signal),
        enabled: isEnabled,
        retry: false,
    });
}

export function useConversations(isEnabled: boolean) {
    return useQuery({ ...conversationsQuery, enabled: isEnabled });
}

export function useConversation(conversationId: string | null) {
    return useQuery({
        queryKey: [...AI_KEY, "conversation", conversationId],
        queryFn: ({ signal }) => aiApi.conversation(conversationId ?? "", signal),
        enabled: conversationId !== null,
        retry: false,
    });
}

export function useAssistantProblem(slug: string) {
    return useQuery({
        queryKey: [...AI_KEY, "problem", slug],
        queryFn: ({ signal }) => aiApi.problem(slug, signal),
        staleTime: 5 * 60_000,
    });
}

export function useDeleteConversation(onDeleted: () => void) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: aiApi.remove,
        onSuccess: (_, conversationId) => {
            onDeleted();
            queryClient.setQueryData<ConversationPage>(
                conversationsQuery.queryKey,
                (page) =>
                    page && {
                        ...page,
                        items: page.items.filter(({ id }) => id !== conversationId),
                    },
            );
            void queryClient.invalidateQueries({ queryKey: conversationsQuery.queryKey });
        },
    });
}

interface Question {
    conversationId: string | null;
    problemId: string | null;
    content: string;
    code?: string;
}

export function useAskAssistant(onStarted: (conversationId: string) => void) {
    const queryClient = useQueryClient();

    const startConversation = async (problemId: string | null, content: string) => {
        await queryClient.prefetchQuery(conversationsQuery);
        const conversation = await aiApi.start(problemId);
        const title = problemId === null ? content : conversation.title;
        queryClient.setQueryData<ConversationDetail>([...AI_KEY, "conversation", conversation.id], {
            conversation,
            messages: [],
        });
        queryClient.setQueryData<ConversationPage>(
            conversationsQuery.queryKey,
            (page) => page && { ...page, items: [{ ...conversation, title }, ...page.items] },
        );
        onStarted(conversation.id);
        return conversation.id;
    };

    return useMutation({
        mutationFn: async ({ conversationId, problemId, content, code }: Question) => {
            const id = conversationId ?? (await startConversation(problemId, content));
            return { id, exchange: await aiApi.ask({ conversationId: id, content, code }) };
        },
        onSuccess: ({ id, exchange }: { id: string; exchange: MessageExchange }) => {
            queryClient.setQueryData([...AI_KEY, "quota"], exchange.quota);
            return queryClient.invalidateQueries({ queryKey: [...AI_KEY, "conversation", id] });
        },
        onSettled: () => {
            void queryClient.invalidateQueries({ queryKey: conversationsQuery.queryKey });
        },
    });
}
