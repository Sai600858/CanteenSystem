package com.example.CanteenSystem;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CanteenSystemApplication {

	public static void main(String[] args) {

        SpringApplication.run(CanteenSystemApplication.class, args);

        System.out.println("Canteen System Application has been started");
	}

}
