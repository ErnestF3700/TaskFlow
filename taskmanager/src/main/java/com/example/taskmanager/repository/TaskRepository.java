
package com.example.taskmanager.repository;

import java.util.List;
import java.util.Optional;

import com.example.taskmanager.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {

    Optional<Task> findFirstByOrderByIdAsc();

    // Pobieranie zadań konkretnego użytkownika
    long countByUserId(Long userId);

    // Pobieranie konkretnego zadania należącego do użytkownika
    Optional<Task> findByIdAndUserId(Long id, Long userId);

    List<Task> findAllByUserId(Long userId);
}
