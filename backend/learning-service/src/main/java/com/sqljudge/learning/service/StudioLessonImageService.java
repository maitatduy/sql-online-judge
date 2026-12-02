package com.sqljudge.learning.service;

import com.sqljudge.learning.client.LessonImage;
import com.sqljudge.learning.client.LessonImageStorage;
import com.sqljudge.learning.dto.response.LessonImageResponse;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionOperations;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class StudioLessonImageService {

    private final StudioCourseAccess studioCourseAccess;
    private final LessonImageStorage lessonImageStorage;
    private final TransactionOperations transactionOperations;

    public LessonImageResponse upload(UUID lessonId, MultipartFile file) {
        transactionOperations.executeWithoutResult(
                status -> studioCourseAccess.editableLesson(lessonId));
        LessonImage image = LessonImages.read(file);
        String url = lessonImageStorage.upload(image);
        log.info(
                "lesson_image_uploaded lessonId={} format={} bytes={}",
                lessonId,
                image.format(),
                image.bytes().length);
        return new LessonImageResponse(url);
    }
}
