import { useMutation } from "@tanstack/react-query";

import { courseStudioApi } from "../api";

export function useUploadLessonImage(lessonId: string) {
    return useMutation({
        mutationFn: (file: File) => courseStudioApi.uploadLessonImage(lessonId, file),
    });
}
