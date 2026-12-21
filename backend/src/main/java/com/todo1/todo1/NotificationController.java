
package com.todo1.todo1.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.todo1.todo1.model.Notification;
import com.todo1.todo1.repository.NotificationRepository;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    // Get all notifications
    @GetMapping
    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    // Get unread notifications
    @GetMapping("/unread")
    public List<Notification> getUnreadNotifications() {

        return notificationRepository.findAll()
                .stream()
                .filter(notification -> !notification.isRead())
                .toList();
    }

    // Mark notification as read
    @PutMapping("/{id}/read")
    public String markAsRead(@PathVariable Long id) {

        Notification notification =
                notificationRepository.findById(id).orElse(null);

        if (notification == null) {
            return "Notification not found";
        }

        notification.setRead(true);
        notificationRepository.save(notification);

        return "Notification marked as read";
    }
}
