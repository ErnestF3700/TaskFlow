
package com.example.taskmanager.service;

import com.example.taskmanager.dto.CreateTaskRequest;
import com.example.taskmanager.dto.TaskResponse;
import com.example.taskmanager.dto.UpdateTaskRequest;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.model.Task;
import com.example.taskmanager.repository.TaskRepository;
import com.example.taskmanager.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(
            TaskRepository taskRepository,
            UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    // Pobranie aktualnie zalogowanego użytkownika
    private User getCurrentUser() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                authentication instanceof org.springframework.security.authentication.AnonymousAuthenticationToken) {
            throw new IllegalStateException("User is not authenticated");
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found"));
    }

    // Walidacja dat zadania
    private void validateTaskDates(
            java.time.LocalDateTime startDate,
            java.time.LocalDateTime dueDate) {

        if (startDate != null &&
                dueDate != null &&
                dueDate.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "Due date cannot be before start date");
        }
    }

    // Pobieranie tylko własnych zadań
    public List<TaskResponse> getTasks() {

        User currentUser = getCurrentUser();

        return taskRepository.findAllByUserId(currentUser.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Liczba własnych zadań
    public long getTaskCount() {

        User currentUser = getCurrentUser();

        return taskRepository.countByUserId(currentUser.getId());
    }

    // Pierwsze własne zadanie
    public Optional<TaskResponse> getFirstTask() {

        User currentUser = getCurrentUser();

        return taskRepository.findAllByUserId(currentUser.getId())
                .stream()
                .findFirst()
                .map(this::mapToResponse);
    }

    // Pobieranie zadania po ID, ale tylko właściciela
    public Optional<TaskResponse> getTaskById(Long id) {

        User currentUser = getCurrentUser();

        return taskRepository.findByIdAndUserId(
                id, currentUser.getId())
                .map(this::mapToResponse);
    }

    // Tworzenie zadania
    public TaskResponse addTask(CreateTaskRequest request) {

        User currentUser = getCurrentUser();

        String title = request.getTitle();

        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException(
                    "Task title cannot be empty");
        }

        validateTaskDates(
                request.getStartDate(),
                request.getDueDate());

        Task newTask = new Task(
                null,
                title.trim(),
                request.getDescription(),
                false);

        newTask.setStartDate(request.getStartDate());
        newTask.setDueDate(request.getDueDate());
        newTask.setUser(currentUser);

        Task savedTask = taskRepository.save(newTask);

        return mapToResponse(savedTask);
    }

    // Aktualizacja tylko własnego zadania
    public Optional<TaskResponse> updateTask(
            Long id,
            UpdateTaskRequest request) {

        User currentUser = getCurrentUser();

        if (request.getTitle() == null ||
                request.getTitle().isBlank()) {
            throw new IllegalArgumentException(
                    "Task title cannot be empty");
        }

        validateTaskDates(
                request.getStartDate(),
                request.getDueDate());

        return taskRepository.findByIdAndUserId(
                id, currentUser.getId())
                .map(task -> {

                    task.setTitle(request.getTitle().trim());
                    task.setDescription(request.getDescription());
                    task.setCompleted(request.isCompleted());
                    task.setStartDate(request.getStartDate());
                    task.setDueDate(request.getDueDate());

                    Task updatedTask = taskRepository.save(task);

                    return mapToResponse(updatedTask);
                });
    }

    // Usuwanie tylko własnego zadania
    public boolean deleteTask(Long id) {

        User currentUser = getCurrentUser();

        Optional<Task> task = taskRepository.findByIdAndUserId(
                id, currentUser.getId());

        if (task.isEmpty()) {
            return false;
        }

        taskRepository.delete(task.get());

        return true;
    }

    // Mapowanie encji na DTO
    private TaskResponse mapToResponse(Task task) {

        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.isCompleted(),
                task.getStartDate(),
                task.getDueDate());
    }
}
