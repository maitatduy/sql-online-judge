package com.sqljudge.contest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableFeignClients
public class ContestServiceApplication {

    public static void main(String[] args) {
        try {
            SpringApplication.run(ContestServiceApplication.class, args);
        } catch (RuntimeException startupFailure) {
            System.exit(1);
        }
    }
}
