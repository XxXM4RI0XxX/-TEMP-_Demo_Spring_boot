package com.example.demo.controller;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final String UPLOAD_DIR = System.getProperty("user.dir") + "/uploads/";

    // =======================
    // Subir archivo (solo ADMIN)
    // =======================
    @PostMapping("/upload")
    public ResponseEntity<?> subirArchivo(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) return ResponseEntity.badRequest().body("Selecciona un archivo");

        try {
            File carpeta = new File(UPLOAD_DIR);
            if (!carpeta.exists() && !carpeta.mkdirs())
                return ResponseEntity.status(500).body("No se pudo crear carpeta uploads");

            String nombreArchivo = file.getOriginalFilename();
            if (nombreArchivo == null || nombreArchivo.isBlank())
                return ResponseEntity.badRequest().body("Nombre de archivo inválido");

            File destino = new File(carpeta, nombreArchivo);
            file.transferTo(destino);

            return ResponseEntity.ok("Archivo subido correctamente: " + nombreArchivo);
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error al subir archivo: " + e.getMessage());
        }
    }

    // =======================
    // Descargar archivo (ADMIN y USER)
    // =======================
    @GetMapping("/download/{filename}")
    public ResponseEntity<Resource> descargarArchivo(@PathVariable String filename) {
        File file = new File(UPLOAD_DIR + filename);
        if (!file.exists()) return ResponseEntity.notFound().build();

        Resource resource = new FileSystemResource(file);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getName() + "\"")
                .body(resource);
    }

    // =======================
    // Listar archivos disponibles
    // =======================
    @GetMapping
    public List<String> listarArchivos() {
        File carpeta = new File(UPLOAD_DIR);
        if (!carpeta.exists()) carpeta.mkdirs();

        String[] archivos = carpeta.list();
        return archivos != null ? Arrays.asList(archivos) : new ArrayList<>();
    }
}
