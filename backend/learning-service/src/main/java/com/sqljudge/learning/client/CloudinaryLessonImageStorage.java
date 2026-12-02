package com.sqljudge.learning.client;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.sqljudge.common.error.ErrorCode;
import com.sqljudge.common.exception.ServiceUnavailableException;
import com.sqljudge.learning.config.CloudinaryProperties;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@EnableConfigurationProperties(CloudinaryProperties.class)
public class CloudinaryLessonImageStorage implements LessonImageStorage {

    private final Cloudinary cloudinary;
    private final CloudinaryProperties properties;

    public CloudinaryLessonImageStorage(CloudinaryProperties properties) {
        this.properties = properties;
        this.cloudinary =
                new Cloudinary(
                        ObjectUtils.asMap(
                                "cloud_name", properties.cloudName(),
                                "api_key", properties.apiKey(),
                                "api_secret", properties.apiSecret(),
                                "secure", true));
    }

    @Override
    public String upload(LessonImage image) {
        try {
            Map<?, ?> result =
                    cloudinary
                            .uploader()
                            .upload(
                                    image.bytes(),
                                    ObjectUtils.asMap(
                                            "public_id", UUID.randomUUID().toString(),
                                            "folder", properties.folder(),
                                            "resource_type", "image",
                                            "overwrite", false,
                                            "timeout", properties.timeoutSeconds()));
            return (String) result.get("secure_url");
        } catch (IOException | RuntimeException ex) {
            log.warn("lesson_image_upload_failed format={}", image.format(), ex);
            throw new ServiceUnavailableException(
                    ErrorCode.LESSON_IMAGE_STORAGE_UNAVAILABLE,
                    "Chưa lưu được ảnh, vui lòng thử lại sau");
        }
    }
}
