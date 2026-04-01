package ru.kata.spring.boot_security.demo;

import org.springframework.stereotype.Component;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.RoleService;
import ru.kata.spring.boot_security.demo.service.UserService;

import javax.annotation.PostConstruct;
import java.util.Set;

@Component
public class InitData {

    private final RoleService roleService;
    private final UserService userService;

    public InitData(RoleService roleService, UserService userService) {
        this.roleService = roleService;
        this.userService = userService;
    }

    @PostConstruct
    public void init() {
        Role adminRole = roleService.findOrCreateByName("ROLE_ADMIN");
        Role userRole = roleService.findOrCreateByName("ROLE_USER");

        provideUser("Admin", "Adminych", "admin@outlook.com",
                "Odmen", "admin", Set.of(adminRole, userRole));

        provideUser("Yaropolk", "Ponosov", "YaropolkPonosov@mail.ru",
                "Yapon", "user1", Set.of(userRole));

        provideUser("Maxim", "Kakunin", "MaximKakunin@gmail.com",
                "AKakKakat", "user2", Set.of(userRole));

        provideUser("Arina", "Amoralnaya", "ArinaAmoralnaya@yandex.ru",
                "Odwomen", "admin2", Set.of(adminRole));
    }

    // метод для определения создания пользователя
    private void provideUser(String name, String lastName,
                             String email, String username,
                             String rawPassword, Set<Role> roles) {
        if (userService.existsByUsername(username)) {
            return;
        }

        // сохранения пользователя идут через UserService
        userService.save(new User(
                name,
                lastName,
                email,
                username,
                rawPassword,
                roles
        ));
    }
}