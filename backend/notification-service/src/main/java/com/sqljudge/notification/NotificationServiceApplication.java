package com.sqljudge.notification;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableFeignClients
@EnableAsync
@ConfigurationPropertiesScan
public class NotificationServiceApplication {

    public static void main(String[] args) {
        try {
            SpringApplication.run(NotificationServiceApplication.class, args);
        } catch (RuntimeException startupFailure) {
            System.exit(1);
        }
    }
}
