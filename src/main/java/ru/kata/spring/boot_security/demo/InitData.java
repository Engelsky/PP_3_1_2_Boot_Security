package ru.kata.spring.boot_security.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.repository.RoleRepository;
import ru.kata.spring.boot_security.demo.repository.UserRepository;

import javax.annotation.PostConstruct;
import java.util.Set;

@Component
public class InitData {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public InitData(RoleRepository roleRepository, UserRepository userRepository,
                    PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostConstruct
    public void init(){
        Role adminRole = provideRole("ROLE_ADMIN");
        Role userRole = provideRole("ROLE_USER");

        provideUser("Admin", "Adminych", "admin@outlook.com",
                "Odmen", "admin", Set.of(adminRole, userRole));

        provideUser("Yaropolk", "Ponosov", "YaropolkPonosov@mail.ru",
                "Yapon", "user1", Set.of(userRole));

        provideUser("Maxim", "Kakunin", "MaximKakunin@gmail.com",
                "AKakKakat", "user2", Set.of(userRole));

        provideUser("Arina", "Amoralnaya", "ArinaAmoralnaya@yandex.ru",
                "Odwomen", "admin2", Set.of(adminRole));
    }

    // метод для определения создания роли
    // проще создания пользователя, так как мало параметров и побочных действий
    private Role provideRole(String roleName) {
        return roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(new Role(roleName)));
    }

    // метод для определения создания пользователя
    private void provideUser(String name, String lastName,
                             String email, String username,
                             String rawPassword, Set<Role> roles) {
        // Проверяем существует ли пользователь, дабы избежать дублей
        // и создаём объект пользователя с помощью выделенного метода и сохраняем в БД
        userRepository.findByUsername(username)
                .orElseGet(() -> userRepository.save(buildUser(name, lastName, email, username, rawPassword, roles)));
    }

    // юзер-конструктор, пароль хешируем сразу
    private User buildUser(String name, String lastName,
                           String email, String username,
                           String rawPassword, Set<Role> roles) {
        return new User(
                name,
                lastName,
                email,
                username,
                passwordEncoder.encode(rawPassword),
                roles
        );
    }
}