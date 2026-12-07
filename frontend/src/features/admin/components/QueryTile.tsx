import type { UseQueryResult } from "@tanstack/react-query";

import { Skeleton } from "@/components/shared/Skeleton";
import { Button } from "@/components/ui/button";

import { StatTile } from "./StatTile";

interface QueryTileProps<T> {
    label: string;
    query: UseQueryResult<T, Error>;
    renderValue: (data: T) => React.ReactNode;
    renderDetail?: (data: T) => React.ReactNode;
}

function TileError({ onRetry }: { onRetry: () => void }) {
    return (
        <p role="alert" className="mt-1 flex items-center gap-2 text-xs text-destructive">
            Chưa tải được
            <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs"
                onClick={onRetry}
            >
                Thử lại
            </Button>
        </p>
    );
}

export function QueryTile<T>({ label, query, renderValue, renderDetail }: QueryTileProps<T>) {
    const { data, isPending } = query;

    if (data !== undefined) {
        return (
            <StatTile label={label} value={renderValue(data)}>
                {renderDetail?.(data)}
            </StatTile>
        );
    }
    return (
        <StatTile label={label} value={isPending ? <Skeleton className="h-8 w-24" /> : "-"}>
            {isPending ? (
                <span role="status" aria-label={`Đang tải ${label.toLowerCase()}`} />
            ) : (
                <TileError onRetry={() => void query.refetch()} />
            )}
        </StatTile>
    );
}
