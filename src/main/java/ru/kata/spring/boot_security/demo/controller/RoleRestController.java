package ru.kata.spring.boot_security.demo.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.Set;

@RestController
@RequestMapping("/api/roles")
public class RoleRestController {
    private final UserService userService;

    public RoleRestController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public Set<Role> getAllRoles() {
        return userService.getAllRoles();
    }
}