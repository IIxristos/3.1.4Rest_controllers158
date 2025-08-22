package ru.kata.spring.boot_security.demo.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.repository.RoleRepository;
import ru.kata.spring.boot_security.demo.repository.UserRepository;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository u, RoleRepository r, PasswordEncoder p) {
        this.userRepo = u;
        this.roleRepo = r;
        this.passwordEncoder = p;
    }

    @Transactional
    @Override
    public void saveUser(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepo.save(user);
    }

    @Transactional
    @Override
    public void updateUser(User user, Set<String> roleNames) {
        User u = userRepo.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        u.setFirstName(user.getFirstName());
        u.setLastName(user.getLastName());
        u.setAge(user.getAge());
        u.setEmail(user.getEmail());
        if (user.getPassword() != null && !user.getPassword().isBlank()) {
            u.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        if (roleNames != null && !roleNames.isEmpty()) {
            Set<Role> roles = roleNames.stream()
                    .map(roleRepo::findByName)
                    .collect(Collectors.toSet());
            u.setRoles(roles);
        }
        userRepo.save(u);
    }

    @Transactional
    @Override
    public void deleteUser(long id) {
        userRepo.deleteById(id);
    }

    @Override
    public User findByEmail(String email) {
        return userRepo.findByEmail(email).orElse(null);
    }

    @Override
    public User getUser(long id) {
        return userRepo.findById(id).orElse(null);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    @Override
    public Set<Role> getAllRoles() {
        return Set.copyOf(roleRepo.findAll());
    }

    @Transactional
    @Override
    public void saveRole(Role role) {
        roleRepo.save(role);
    }

    @Transactional
    @Override
    public void createUserWithRoles(User user, Set<String> roleNames) {
        if (findByEmail(user.getEmail()) != null) {
            throw new RuntimeException("Пользователь с таким email уже существует");
        }
        if (roleNames != null && !roleNames.isEmpty()) {
            Set<Role> roles = roleNames.stream()
                    .map(roleRepo::findByName)
                    .collect(Collectors.toSet());
            user.setRoles(roles);
        }
        saveUser(user);
    }
}
