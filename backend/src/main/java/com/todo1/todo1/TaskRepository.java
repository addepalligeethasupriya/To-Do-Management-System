
package com.todo1.todo1.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.todo1.todo1.model.Task;

import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    // Get all tasks of a user
    List<Task> findByUserId(Long userId);

    // Get a particular task belonging to a user
    Task findByIdAndUserId(Long id, Long userId);

    // Calendar
    List<Task> findByUserIdAndDueDate(Long userId, LocalDate dueDate);

    List<Task> findByUserIdAndDueDateBetween(
            Long userId, LocalDate startDate, LocalDate endDate);

    // Today's notifications
    List<Task> findByUserIdAndDueDateAndStatusNotIgnoreCase(
            Long userId, LocalDate dueDate, String status);

    // Weekly and monthly notifications
    List<Task> findByUserIdAndDueDateBetweenAndStatusNotIgnoreCase(
            Long userId, LocalDate startDate,
            LocalDate endDate, String status);

    // Overdue notifications
    List<Task> findByUserIdAndDueDateBeforeAndStatusNotIgnoreCase(
            Long userId, LocalDate date, String status);
}
