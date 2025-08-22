package ru.kata.spring.boot_security.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore; // <-- добавьте
import jakarta.persistence.*;
import org.springframework.security.core.GrantedAuthority;

import java.util.Objects;
import java.util.Set;

@Entity
@Table(name = "roles", uniqueConstraints = @UniqueConstraint(columnNames = "name"))
public class Role implements GrantedAuthority {
    private static final String ROLE_PREFIX = "ROLE_";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    // игнорируем поле users при сериализации JSON (предотвращаем рекурсию)
    @ManyToMany(mappedBy = "roles", fetch = FetchType.LAZY)
    @JsonIgnore
    private Set<User> users;

    public Role() { }

    public Role(String name) {
        this.name = name.replaceFirst("^ROLE_", "");
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    /** Чистое имя без префикса */
    public String getName() { return name; }
    public void setName(String name) {
        this.name = name.replaceFirst("^ROLE_", "");
    }

    @Override
    public String getAuthority() {
        // Spring Security увидит "ROLE_ADMIN" / "ROLE_USER"
        return ROLE_PREFIX + name;
    }

    @Override
    public String toString() {
        // Для отображения: Admin / User
        return name;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Role)) return false;
        Role r = (Role) o;
        return Objects.equals(id, r.id) &&
                Objects.equals(name, r.name);
    }
    @Override
    public int hashCode() {
        return Objects.hash(id, name);
    }
}
