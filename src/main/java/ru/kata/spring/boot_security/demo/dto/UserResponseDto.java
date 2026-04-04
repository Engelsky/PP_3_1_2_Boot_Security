package ru.kata.spring.boot_security.demo.dto;

import java.util.LinkedHashSet;
import java.util.Set;

public class UserResponseDto {

    private Long id;
    private String name;
    private String lastName;
    private String email;
    private String username;
    private Set<RoleDto> roles = new LinkedHashSet<>();

    public UserResponseDto() {}

    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }

    public String getLastName() {
        return lastName;
    }
    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }
    public void setEmail(String email) {
        this.email = email;
    }

    public String getUsername() {
        return username;
    }
    public void setUsername(String username) {
        this.username = username;
    }

    public Set<RoleDto> getRoles() {
        return roles;
    }
    public void setRoles(Set<RoleDto> roles) {
        this.roles = roles;
    }
}