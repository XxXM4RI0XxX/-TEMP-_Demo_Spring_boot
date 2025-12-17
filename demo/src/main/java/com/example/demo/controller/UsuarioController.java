package com.example.demo.controller;

import com.example.demo.model.Usuario;
import com.example.demo.service.UsuarioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    // =======================
    // CREAR USUARIO (ADMIN)
    // =======================
    @PostMapping
    public ResponseEntity<?> crear(@RequestBody Usuario usuario) {
        try {
            if (usuario.getUsername() == null || usuario.getPassword() == null) {
                return ResponseEntity.badRequest().body("Username y password son obligatorios");
            }

//            if (usuario.getRol() == null || usuario.getRol().isEmpty()) {
//                usuario.setRol("ROLE_USER");
//            }

            Usuario usuarioGuardado = service.guardar(usuario);
            return ResponseEntity.ok(usuarioGuardado);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error al registrar usuario");
        }
    }

    // =======================
    // LISTAR USUARIOS (ADMIN y USER)
    // =======================
    @GetMapping
    public List<Usuario> listar() {
        return service.listar();
    }

    // =======================
    // EDITAR USUARIO (ADMIN)
    // =======================
    @PutMapping("/{id}")
    public ResponseEntity<?> editar(@PathVariable Long id, @RequestBody Usuario usuario) {
        try {
            Usuario u = service.actualizar(id, usuario);
            return ResponseEntity.ok(u);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error al actualizar usuario");
        }
    }

    // =======================
    // ELIMINAR USUARIO (ADMIN)
    // =======================
    
    @DeleteMapping("/all")
public ResponseEntity<?> eliminarTodos() {
    service.eliminarTodos();
    return ResponseEntity.ok("Todos los usuarios eliminados");
}
   
  
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            service.eliminar(id);
            return ResponseEntity.ok("Usuario eliminado correctamente");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error al eliminar usuario");
        }
    }
}
