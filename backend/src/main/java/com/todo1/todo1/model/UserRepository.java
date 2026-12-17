
package com.todo1.todo1.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.todo1.todo1.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    User findByEmail(String email);

}
