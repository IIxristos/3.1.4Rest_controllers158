package ru.kata.spring.boot_security.demo.configs;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class MvcConfig implements WebMvcConfigurer {
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // корень → /admin
        registry.addRedirectViewController("/", "/admin");
        // отдаём шаблон admin/index.html как статическую страницу — JS внутри него загружает данные через /api/*
        registry.addViewController("/admin").setViewName("admin/index");
        // стандартные страницы
        registry.addViewController("/login").setViewName("login");
        registry.addViewController("/access-denied").setViewName("access-denied");
        registry.addViewController("/user").setViewName("user");
    }
}
