import { apiClient } from "@/lib/api-client";
import type { Page } from "@/lib/pagination";

export const ANNOUNCEMENT_PAGE_SIZE = 20;

export interface Announcement {
    id: string;
    title: string;
    link: string | null;
    recipientCount: number;
    isDelivered: boolean;
    createdAt: string;
}

export interface NewAnnouncement {
    title: string;
    link?: string;
}

export const announcementApi = {
    list: (page: number, signal?: AbortSignal) =>
        apiClient.get<Page<Announcement>>("/api/admin/announcements", {
            params: { page, size: ANNOUNCEMENT_PAGE_SIZE },
            signal,
        }),
    send: (announcement: NewAnnouncement) =>
        apiClient.post<Announcement>("/api/admin/announcements", announcement),
};
