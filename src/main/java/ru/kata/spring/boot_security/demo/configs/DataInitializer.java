package ru.kata.spring.boot_security.demo.configs;

import jakarta.transaction.Transactional;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {
    private final UserService us;
    private final PasswordEncoder pe;

    public DataInitializer(UserService us, PasswordEncoder pe) {
        this.us = us;
        this.pe = pe;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (us.getAllRoles().isEmpty()) {
            us.saveRole(new Role("ADMIN"));
            us.saveRole(new Role("USER"));
        }
        if (us.findByEmail("admin@mail.ru") == null) {
            User a = new User();
            a.setFirstName("Admin"); a.setLastName("Root");
            a.setEmail("admin@mail.ru"); a.setAge(30);
            a.setPassword("admin");
            us.createUserWithRoles(a, Set.of("ADMIN","USER"));
        }
        if (us.findByEmail("user@mail.ru") == null) {
            User u = new User();
            u.setFirstName("User"); u.setLastName("Basic");
            u.setEmail("user@mail.ru"); u.setAge(25);
            u.setPassword("user");
            us.createUserWithRoles(u, Set.of("USER"));
        }
    }
}
