
package com.todo1.todo1.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.todo1.todo1.model.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {

}
