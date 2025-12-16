package com.example.demo.repo;

import com.example.demo.model.Usuario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    // Aquí puedes agregar métodos personalizados si los necesitas
    // Por ejemplo, para verificar si el username ya existe:
    Optional<Usuario> findByUsername(String username);

    public boolean existsByUsername(String username);
}
