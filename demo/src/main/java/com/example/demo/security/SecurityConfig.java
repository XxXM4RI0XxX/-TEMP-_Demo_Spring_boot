package com.example.demo.security;

import com.example.demo.model.Usuario;
import com.example.demo.repo.UsuarioRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth

                // =======================
                // RECURSOS PÚBLICOS
                // =======================
                .requestMatchers(
                        "/",
                        "/login.html",
                        "/dashboard.html",
                        "/css/**",
                        "/js/**",
                        "/app.js"
                ).permitAll()

                // =======================
                // API PROTEGIDA
                // =======================
                .requestMatchers("/api/usuarios").hasAnyRole("ADMIN", "USER")
                .requestMatchers("/api/usuarios/**").hasRole("ADMIN")
                .requestMatchers("/api/files/upload").hasRole("ADMIN")
                .requestMatchers("/api/files/**").hasAnyRole("ADMIN", "USER")

                // TODO LO DEMÁS
                .anyRequest().authenticated()
            )
            .httpBasic(Customizer.withDefaults());

        return http.build();
    }

    @Bean
    public UserDetailsService userDetailsService(UsuarioRepository repo) {
        return username -> {
            Usuario u = repo.findByUsername(username)
                    .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));

            return User.builder()
                    .username(u.getUsername())
                    .password(u.getPassword())
                    .roles(u.getRol().replace("ROLE_", "").trim())
                    .build();
        };
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}