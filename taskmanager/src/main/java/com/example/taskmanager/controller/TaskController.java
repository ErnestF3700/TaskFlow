
package com.example.taskmanager.controller;

import com.example.taskmanager.dto.CreateTaskRequest;
import com.example.taskmanager.dto.UpdateTaskRequest;
import com.example.taskmanager.dto.TaskResponse;
import com.example.taskmanager.service.TaskService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // GET - tylko zadania zalogowanego użytkownika
    @GetMapping
    public List<TaskResponse> getTasks() {
        return taskService.getTasks();
    }

    // GET - liczba własnych zadań
    @GetMapping("/count")
    public long getTaskCount() {
        return taskService.getTaskCount();
    }

    // GET - pierwsze własne zadanie
    @GetMapping("/first")
    public ResponseEntity<TaskResponse> getFirstTask() {
        return taskService.getFirstTask()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // GET - konkretne zadanie, jeśli należy do użytkownika
    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTaskById(
            @PathVariable Long id) {

        return taskService.getTaskById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST - utworzenie zadania dla zalogowanego użytkownika
    @PostMapping
    public ResponseEntity<TaskResponse> addTask(
            @Valid @RequestBody CreateTaskRequest request) {

        TaskResponse response = taskService.addTask(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // PUT - aktualizacja wyłącznie własnego zadania
    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTaskRequest request) {

        return taskService.updateTask(id, request)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE - usunięcie wyłącznie własnego zadania
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long id) {

        boolean removed = taskService.deleteTask(id);

        if (!removed) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
