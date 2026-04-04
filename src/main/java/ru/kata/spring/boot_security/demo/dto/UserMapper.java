package ru.kata.spring.boot_security.demo.dto;

import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;

import java.util.LinkedHashSet;
import java.util.stream.Collectors;

// Я нарочно не сделал маппер бином, потому что
// в данных обстоятельствах он нужен только для преобразования сущностей в dto туда, обратно,
// в связи с чем, не придется плодить лишний бин и лишний код в контроллерах.
// Для крупного проекта, думаю, лучше @Component
public final class UserMapper {
    private UserMapper() {}

    public static RoleDto toRoleDto(Role role) {
        return new RoleDto(role.getId(), role.getName());
    }

    public static UserResponseDto toUserResponseDto(User user) {
        UserResponseDto dto = new UserResponseDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setLastName(user.getLastName());
        dto.setEmail(user.getEmail());
        dto.setUsername(user.getUsername());
        dto.setRoles(
                user.getRoles().stream()
                        .map(UserMapper::toRoleDto)
                        .collect(Collectors.toCollection(LinkedHashSet::new))
        );
        return dto;
    }

    public static User toUser(UserRequestDto dto) {
        User user = new User();
        user.setId(dto.getId());
        user.setName(dto.getName());
        user.setLastName(dto.getLastName());
        user.setEmail(dto.getEmail());
        user.setUsername(dto.getUsername());
        user.setPassword(dto.getPassword());
        return user;
    }
}