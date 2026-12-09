package com.sqljudge.discovery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class DiscoveryServerApplication {

    public static void main(String[] args) {
        try {
            SpringApplication.run(DiscoveryServerApplication.class, args);
        } catch (RuntimeException startupFailure) {
            System.exit(1);
        }
    }
}
