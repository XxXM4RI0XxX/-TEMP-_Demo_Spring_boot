package com.example.demo.service;

import com.example.demo.model.Usuario;
import com.example.demo.repo.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    // =======================
    // CREAR USUARIO
    // =======================
    public Usuario guardar(Usuario usuario) throws Exception {
        if (repository.existsByUsername(usuario.getUsername())) {
            throw new Exception("El username ya existe");
        }
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        if (usuario.getRol() == null || usuario.getRol().isEmpty()) {
            usuario.setRol("ROLE_USER");
        }
        return repository.save(usuario);
    }

    // =======================
    // LISTAR USUARIOS
    // =======================
    public List<Usuario> listar() {
        return repository.findAll();
    }

    // =======================
    // ACTUALIZAR USUARIO
    // =======================
    public Usuario actualizar(Long id, Usuario usuarioActualizado) throws Exception {
        Optional<Usuario> optional = repository.findById(id);
        if (!optional.isPresent()) {
            throw new Exception("Usuario no encontrado");
        }

        Usuario usuario = optional.get();
        usuario.setUsername(usuarioActualizado.getUsername());
        if (usuarioActualizado.getPassword() != null && !usuarioActualizado.getPassword().isEmpty()) {
            usuario.setPassword(passwordEncoder.encode(usuarioActualizado.getPassword()));
        }
        if (usuarioActualizado.getRol() != null && !usuarioActualizado.getRol().isEmpty()) {
            usuario.setRol(usuarioActualizado.getRol());
        }
        return repository.save(usuario);
    }

    // =======================
    // ELIMINAR USUARIO
    // =======================
    public void eliminar(Long id) throws Exception {
        if (!repository.existsById(id)) {
            throw new Exception("Usuario no encontrado");
        }
        repository.deleteById(id);
    }

    // =======================
    // VERIFICAR EXISTENCIA
    // =======================
    public boolean existeUsuario(String username) {
        return repository.existsByUsername(username);
    }

    public void eliminarTodos() {
        throw new UnsupportedOperationException("Not supported yet."); // Generated from nbfs://nbhost/SystemFileSystem/Templates/Classes/Code/GeneratedMethodBody
    }
}





