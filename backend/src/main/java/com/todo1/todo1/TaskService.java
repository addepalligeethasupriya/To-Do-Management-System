
package com.todo1.todo1.service;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import com.todo1.todo1.model.Task;
import com.todo1.todo1.repository.TaskRepository;

import java.time.LocalDate;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    public Task completeTask(Long id, Long userId) {

        Task task = taskRepository.findByIdAndUserId(id, userId);

        if (task == null) {
            return null;
        }

        task.setStatus("Completed");
        taskRepository.save(task);

        String repeat = task.getRecurrenceType();

        if (repeat == null || repeat.equals("None")) {
            return task;
        }

        LocalDate nextDate = task.getDueDate();

        if (nextDate == null) {
            return task;
        }

        if (repeat.equals("Daily")) {
            nextDate = nextDate.plusDays(1);
        }
        else if (repeat.equals("Weekly")) {
            nextDate = nextDate.plusWeeks(1);
        }
        else if (repeat.equals("Monthly")) {
            nextDate = nextDate.plusMonths(1);
        }
        else if (repeat.equals("Custom")) {

            Integer interval = task.getRecurrenceInterval();

            if (interval != null && interval > 0) {
                nextDate = nextDate.plusDays(interval);
            }
        }

        if (task.getRecurrenceEndDate() != null
                && nextDate.isAfter(task.getRecurrenceEndDate())) {
            return task;
        }

        Task newTask = new Task();

        newTask.setTitle(task.getTitle());
        newTask.setDescription(task.getDescription());
        newTask.setPriority(task.getPriority());
        newTask.setStatus("Pending");
        newTask.setDueDate(nextDate);

        newTask.setRecurrenceType(task.getRecurrenceType());
        newTask.setRecurrenceInterval(task.getRecurrenceInterval());
        newTask.setRecurrenceEndDate(task.getRecurrenceEndDate());
        newTask.setNextDueDate(nextDate);

        // Keep the same owner
        newTask.setUser(task.getUser());

        taskRepository.save(newTask);

        return task;
    }
}
