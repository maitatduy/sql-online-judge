package com.sqljudge.learning.integration;

import com.sqljudge.learning.client.LessonImage;
import com.sqljudge.learning.client.LessonImageStorage;
import java.util.UUID;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

@Component
@Primary
class InMemoryLessonImageStorage implements LessonImageStorage {

    @Override
    public String upload(LessonImage image) {
        return "https://res.cloudinary.test/lessons/"
                + UUID.randomUUID()
                + "."
                + image.format().name().toLowerCase();
    }
}
