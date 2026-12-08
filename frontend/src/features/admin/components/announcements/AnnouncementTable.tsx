import { SquareArrowOutUpRight } from "lucide-react";

import { IconAction } from "@/components/shared/IconAction";
import { formatNumber, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { Announcement } from "../../announcements/api";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");

interface AnnouncementTableProps {
    announcements: Announcement[];
    now: Date;
}

export function AnnouncementTable({ announcements, now }: AnnouncementTableProps) {
    return (
        <div role="region" aria-label="Bảng thông báo" tabIndex={0} className="overflow-x-auto">
            <table aria-label="Đã gửi" className="w-full min-w-[760px] border-collapse text-[13px]">
                <thead>
                    <tr>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Nội dung
                        </th>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Đường dẫn
                        </th>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Trạng thái
                        </th>
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Người nhận
                        </th>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Gửi lúc
                        </th>
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Hành động
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {announcements.map((announcement) => (
                        <tr key={announcement.id} className="hover:bg-surface/60">
                            <td className={cn(BODY_CELL_CLASS, "max-w-md font-semibold")}>
                                {announcement.title}
                            </td>
                            <td className={cn(BODY_CELL_CLASS, "text-muted-foreground")}>
                                {announcement.link ?? "-"}
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <span className="inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 font-semibold whitespace-nowrap text-muted-foreground">
                                    {announcement.isDelivered ? "Đã gửi" : "Đang gửi…"}
                                </span>
                            </td>
                            <td className={`${BODY_CELL_CLASS} text-right`}>
                                {announcement.isDelivered
                                    ? formatNumber(announcement.recipientCount)
                                    : "-"}
                            </td>
                            <td
                                className={cn(
                                    BODY_CELL_CLASS,
                                    "whitespace-nowrap text-muted-foreground",
                                )}
                            >
                                <time dateTime={announcement.createdAt}>
                                    {formatRelativeTime(announcement.createdAt, now)}
                                </time>
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <div className="flex justify-end gap-1">
                                    {announcement.link ? (
                                        <IconAction
                                            label={`Mở đường dẫn ${announcement.link}`}
                                            tooltip="Mở đường dẫn"
                                            icon={SquareArrowOutUpRight}
                                            href={announcement.link}
                                        />
                                    ) : null}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
