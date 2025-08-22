package ru.kata.spring.boot_security.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
public class AdminRestController {
    private final UserService userService;

    public AdminRestController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    public List<User> getAllUsers(@RequestParam(required = false) Set<String> selectedRoles) {
        List<User> all = userService.getAllUsers();
        if (selectedRoles == null || selectedRoles.isEmpty()) {
            return all;
        }
        // оставляем только тех, у кого хотя бы одна роль из selectedRoles
        return all.stream()
                .filter(u -> u.getRoles().stream()
                        .map(Role::getName)
                        .anyMatch(selectedRoles::contains))
                .toList();
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUser(@PathVariable long id) {
        User u = userService.getUser(id);
        return u != null
                ? ResponseEntity.ok(u)
                : ResponseEntity.notFound().build();
    }

    @PostMapping("/users")
    public ResponseEntity<User> createUser(
            @RequestBody User user,
            @RequestParam Set<String> selectedRoles) {
        userService.createUserWithRoles(user, selectedRoles);
        return new ResponseEntity<>(user, HttpStatus.CREATED);
    }

    @PatchMapping("/users/{id}")
    public ResponseEntity<User> updateUser(
            @PathVariable long id,
            @RequestBody User user,
            @RequestParam Set<String> selectedRoles) {
        user.setId(id);
        userService.updateUser(user, selectedRoles);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}