
package com.todo1.todo1.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.todo1.todo1.model.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    boolean existsByTaskIdAndType(Long taskId, String type);

}
