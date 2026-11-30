import { useEffect, useState } from "react";

interface ChatSession {
    key: number;
    conversationId: string | null;
    startedId: string | null;
}

export function useChatSession(
    selectedId: string | null,
    onSelect: (conversationId: string) => void,
) {
    const [session, setSession] = useState<ChatSession>({
        key: 0,
        conversationId: selectedId,
        startedId: null,
    });
    const { key, startedId } = session;

    if (session.conversationId !== selectedId) {
        const isStartedHere = selectedId !== null && selectedId === startedId;
        setSession({
            key: isStartedHere ? key : key + 1,
            conversationId: selectedId,
            startedId: null,
        });
    }

    useEffect(() => {
        if (startedId !== null) {
            onSelect(startedId);
        }
    }, [startedId, onSelect]);

    const start = (conversationId: string) =>
        setSession((current) =>
            current.key === key ? { ...current, startedId: conversationId } : current,
        );

    return { key, start };
}
