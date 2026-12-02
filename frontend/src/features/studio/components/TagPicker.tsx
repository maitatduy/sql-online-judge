import { MAX_TAGS } from "../schemas";
import type { StudioTag } from "../types";

interface TagPickerProps {
    tags: StudioTag[];
    selected: string[];
    error: string | undefined;
    onToggle: (slug: string) => void;
}

export function TagPicker({ tags, selected, error, onToggle }: TagPickerProps) {
    return (
        <fieldset aria-describedby="problem-tags-hint" className="flex flex-col gap-1.5">
            <legend className="text-sm font-medium">Chủ đề</legend>
            <p id="problem-tags-hint" className="text-[13px] text-muted-foreground">
                Chọn tối đa {MAX_TAGS} chủ đề.
            </p>
            <div className="mt-1 flex flex-wrap gap-2">
                {tags.map((tag) => {
                    const isSelected = selected.includes(tag.slug);
                    return (
                        <label
                            key={tag.slug}
                            className="flex min-h-9 items-center gap-2 rounded-md border px-3 text-sm has-checked:border-brand has-checked:bg-brand-soft"
                        >
                            <input
                                type="checkbox"
                                checked={isSelected}
                                disabled={!isSelected && selected.length >= MAX_TAGS}
                                onChange={() => onToggle(tag.slug)}
                            />
                            {tag.name}
                        </label>
                    );
                })}
            </div>
            {error ? (
                <p id="problem-tagSlugs-error" className="text-[13px] text-destructive">
                    {error}
                </p>
            ) : null}
        </fieldset>
    );
}
