
package com.todo1.todo1.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.scheduling.annotation.Scheduled;

import com.todo1.todo1.model.Task;
import com.todo1.todo1.model.Notification;
import com.todo1.todo1.repository.TaskRepository;
import com.todo1.todo1.repository.NotificationRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Scheduled(fixedRate = 60000)
    public void checkTaskDeadlines() {

        List<Task> tasks = taskRepository.findAll();

        LocalDate today = LocalDate.now();

        for (Task task : tasks) {

            if (task.getDueDate() == null) {
                continue;
            }

            if ("Completed".equalsIgnoreCase(task.getStatus())) {
                continue;
            }

            // Upcoming task reminder
            if (task.getDueDate().equals(today.plusDays(1))) {

                if (!notificationRepository.existsByTaskIdAndType(
                        task.getId(), "UPCOMING")) {

                    Notification notification = new Notification();

                    notification.setTaskId(task.getId());
                    notification.setMessage(
                            task.getTitle() + " is due tomorrow!");

                    notification.setType("UPCOMING");
                    notification.setRead(false);
                    notification.setCreatedAt(LocalDateTime.now());

                    notificationRepository.save(notification);
                }
            }

            // Overdue task reminder
            if (task.getDueDate().isBefore(today)) {

                if (!notificationRepository.existsByTaskIdAndType(
                        task.getId(), "OVERDUE")) {

                    Notification notification = new Notification();

                    notification.setTaskId(task.getId());
                    notification.setMessage(
                            task.getTitle() + " is overdue!");

                    notification.setType("OVERDUE");
                    notification.setRead(false);
                    notification.setCreatedAt(LocalDateTime.now());

                    notificationRepository.save(notification);
                }
            }
        }
    }
}
