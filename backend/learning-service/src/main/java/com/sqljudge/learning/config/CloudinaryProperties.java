package com.sqljudge.learning.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("sqljudge.lesson-images.cloudinary")
public record CloudinaryProperties(
        String cloudName, String apiKey, String apiSecret, String folder, int timeoutSeconds) {}
