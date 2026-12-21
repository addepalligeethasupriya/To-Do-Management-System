
package com.todo1.todo1.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;

import com.todo1.todo1.model.Task;
import com.todo1.todo1.repository.TaskRepository;
import com.todo1.todo1.service.TaskService;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.ArrayList;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskService taskService;

    // Add a new task
    @PostMapping
    public Task addTask(@RequestBody Task task) {
        return taskRepository.save(task);
    }

    // Get all tasks
    @GetMapping
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    // Get task by ID
    @GetMapping("/{id}")
    public Task getTaskById(@PathVariable Long id) {
        return taskRepository.findById(id).orElse(null);
    }

    // Update a task
    @PutMapping("/{id}")
    public Task updateTask(@PathVariable Long id,
                           @RequestBody Task task) {

        Task oldTask = taskRepository.findById(id).orElse(null);

        if (oldTask != null) {

            if (!"Completed".equalsIgnoreCase(oldTask.getStatus())
                    && "Completed".equalsIgnoreCase(task.getStatus())) {

                return taskService.completeTask(id);
            }

            oldTask.setTitle(task.getTitle());
            oldTask.setDescription(task.getDescription());
            oldTask.setStatus(task.getStatus());
            oldTask.setPriority(task.getPriority());
            oldTask.setDueDate(task.getDueDate());

            oldTask.setRecurrenceType(task.getRecurrenceType());
            oldTask.setRecurrenceInterval(task.getRecurrenceInterval());
            oldTask.setRecurrenceEndDate(task.getRecurrenceEndDate());

            return taskRepository.save(oldTask);
        }

        return null;
    }

    // Delete a task
    @DeleteMapping("/{id}")
    public String deleteTask(@PathVariable Long id) {
        taskRepository.deleteById(id);
        return "Task deleted successfully";
    }

    // Dashboard counts
    @GetMapping("/dashboard")
    public Map<String, Long> getDashboard() {

        List<Task> tasks = taskRepository.findAll();

        long total = tasks.size();
        long pending = 0;
        long inProgress = 0;
        long completed = 0;
        long overdue = 0;

        for (Task task : tasks) {

            if ("Pending".equalsIgnoreCase(task.getStatus())) {
                pending++;
            }

            if ("In Progress".equalsIgnoreCase(task.getStatus())) {
                inProgress++;
            }

            if ("Completed".equalsIgnoreCase(task.getStatus())) {
                completed++;
            }

            if (task.getDueDate() != null
                    && task.getDueDate().isBefore(LocalDate.now())
                    && !"Completed".equalsIgnoreCase(task.getStatus())) {
                overdue++;
            }
        }

        Map<String, Long> result = new LinkedHashMap<>();

        result.put("totalTasks", total);
        result.put("pendingTasks", pending);
        result.put("inProgressTasks", inProgress);
        result.put("completedTasks", completed);
        result.put("overdueTasks", overdue);

        return result;
    }

    // Get tasks by status (Kanban)
    @GetMapping("/status/{status}")
    public List<Task> getTasksByStatus(@PathVariable String status) {

        List<Task> tasks = taskRepository.findAll();
        List<Task> result = new ArrayList<>();

        for (Task task : tasks) {
            if (status.equalsIgnoreCase(task.getStatus())) {
                result.add(task);
            }
        }

        return result;
    }

    // Sort tasks by priority
    @GetMapping("/priority")
    public List<Task> sortByPriority() {

        List<Task> tasks = taskRepository.findAll();

        tasks.sort((a, b) -> {
            int p1 = getPriorityValue(a.getPriority());
            int p2 = getPriorityValue(b.getPriority());

            return Integer.compare(p1, p2);
        });

        return tasks;
    }

    // Priority order
    private int getPriorityValue(String priority) {

        if ("High".equalsIgnoreCase(priority)) {
            return 1;
        } else if ("Medium".equalsIgnoreCase(priority)) {
            return 2;
        } else if ("Low".equalsIgnoreCase(priority)) {
            return 3;
        }

        return 4;
    }

    // Sort tasks by nearest deadline
    @GetMapping("/deadline")
    public List<Task> sortByDeadline() {

        List<Task> tasks = taskRepository.findAll();

        tasks.sort((a, b) -> {

            if (a.getDueDate() == null) return 1;
            if (b.getDueDate() == null) return -1;

            return a.getDueDate().compareTo(b.getDueDate());
        });

        return tasks;
    }

    // Calendar: Tasks by date
    @GetMapping("/calendar/date/{date}")
    public List<Task> getTasksByDate(@PathVariable LocalDate date) {
        return taskRepository.findByDueDate(date);
    }

    // Calendar: Tasks by month
    @GetMapping("/calendar/month/{year}/{month}")
    public List<Task> getTasksByMonth(
            @PathVariable int year,
            @PathVariable int month) {

        List<Task> tasks = taskRepository.findAll();
        List<Task> result = new ArrayList<>();

        for (Task task : tasks) {

            if (task.getDueDate() != null
                    && task.getDueDate().getYear() == year
                    && task.getDueDate().getMonthValue() == month) {

                result.add(task);
            }
        }

        return result;
    }

    // Notification: Today's pending and in-progress tasks
    @GetMapping("/notifications/today")
    public List<Task> getTodayNotifications() {

        return taskRepository.findByDueDateAndStatusNotIgnoreCase(
                LocalDate.now(),
                "Completed"
        );
    }

    // Notification: Upcoming weekly tasks
    @GetMapping("/notifications/weekly")
    public List<Task> getWeeklyNotifications() {

        LocalDate today = LocalDate.now();

        return taskRepository.findByDueDateBetweenAndStatusNotIgnoreCase(
                today,
                today.plusDays(6),
                "Completed"
        );
    }

    // Notification: Upcoming monthly tasks
    @GetMapping("/notifications/monthly")
    public List<Task> getMonthlyNotifications() {

        LocalDate today = LocalDate.now();

        LocalDate endOfMonth = today.withDayOfMonth(
                today.lengthOfMonth()
        );

        return taskRepository.findByDueDateBetweenAndStatusNotIgnoreCase(
                today,
                endOfMonth,
                "Completed"
        );
    }

    // Notification: Overdue tasks
    @GetMapping("/notifications/overdue")
    public List<Task> getOverdueNotifications() {

        return taskRepository.findByDueDateBeforeAndStatusNotIgnoreCase(
                LocalDate.now(),
                "Completed"
        );
    }
}
