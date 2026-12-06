package com.autocare360.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableScheduling
public class Autocare360ApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(Autocare360ApiApplication.class, args);
    }
}