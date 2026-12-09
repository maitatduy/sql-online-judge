package com.sqljudge.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.config.server.EnableConfigServer;

@SpringBootApplication
@EnableConfigServer
public class ConfigServerApplication {

    public static void main(String[] args) {
        try {
            SpringApplication.run(ConfigServerApplication.class, args);
        } catch (RuntimeException startupFailure) {
            System.exit(1);
        }
    }
}
