package com.example.CanteenSystem.controller;

import com.example.CanteenSystem.model.MenuItem;
import com.example.CanteenSystem.repository.MenuItemRepository;
import com.example.CanteenSystem.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
public class MenuItemController {

    private final MenuItemRepository menuItemRepository;
    private final FileStorageService fileStorageService;

    public MenuItemController(MenuItemRepository menuItemRepository, FileStorageService fileStorageService) {
        this.menuItemRepository = menuItemRepository;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    public ResponseEntity<List<MenuItem>> getAllMenuItems() {
        return ResponseEntity.ok(menuItemRepository.findAll());
    }

    @GetMapping("/active")
    public ResponseEntity<List<MenuItem>> getActiveMenuItems() {
        return ResponseEntity.ok(menuItemRepository.findByIsActiveTrue());
    }

    @PostMapping
    @PreAuthorize("hasRole('CANTEEN_MANAGER')")
    public ResponseEntity<MenuItem> createMenuItem(
            @RequestParam("name") String name,
            @RequestParam("price") Double price,
            @RequestParam("isActive") boolean isActive,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        MenuItem item = new MenuItem();
        item.setName(name);
        item.setPrice(price);
        item.setActive(isActive);

        if (image != null && !image.isEmpty()) {
            String fileUrl = fileStorageService.storeFile(image);
            item.setImageUrl(fileUrl);
        }

        return ResponseEntity.ok(menuItemRepository.save(item));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CANTEEN_MANAGER')")
    public ResponseEntity<MenuItem> updateMenuItem(
            @PathVariable Long id,
            @RequestParam("name") String name,
            @RequestParam("price") Double price,
            @RequestParam("isActive") boolean isActive,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));

        item.setName(name);
        item.setPrice(price);
        item.setActive(isActive);

        if (image != null && !image.isEmpty()) {
            String fileUrl = fileStorageService.storeFile(image);
            item.setImageUrl(fileUrl);
        }

        return ResponseEntity.ok(menuItemRepository.save(item));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CANTEEN_MANAGER')")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable Long id) {
        menuItemRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
