package com.sqljudge.problem;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@ConfigurationPropertiesScan
public class ProblemServiceApplication {

    public static void main(String[] args) {
        try {
            SpringApplication.run(ProblemServiceApplication.class, args);
        } catch (RuntimeException startupFailure) {
            System.exit(1);
        }
    }
}
