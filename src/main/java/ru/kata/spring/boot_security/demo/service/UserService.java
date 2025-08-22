package ru.kata.spring.boot_security.demo.service;

import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;
import java.util.Set;

public interface UserService {
    void saveUser(User user);
    void updateUser(User user, Set<String> roleNames);
    void deleteUser(long id);
    User findByEmail(String email);
    User getUser(long id);
    List<User> getAllUsers();
    Set<Role> getAllRoles();
    void saveRole(Role role);
    void createUserWithRoles(User user, Set<String> roleNames);
}
