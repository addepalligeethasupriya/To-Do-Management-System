
package com.todo1.todo1.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.todo1.todo1.model.Task;

import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    // Calendar: Tasks by date
    List<Task> findByDueDate(LocalDate dueDate);

    // Notifications: Today's tasks
    List<Task> findByDueDateAndStatusNotIgnoreCase(
            LocalDate dueDate, String status);

    // Notifications: Weekly and monthly tasks
    List<Task> findByDueDateBetween(
            LocalDate startDate, LocalDate endDate);

    List<Task> findByDueDateBetweenAndStatusNotIgnoreCase(
            LocalDate startDate, LocalDate endDate, String status);

    // Notifications: Overdue tasks
    List<Task> findByDueDateBeforeAndStatusNotIgnoreCase(
            LocalDate date, String status);
}
