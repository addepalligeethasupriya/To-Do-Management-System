
package com.todo1.todo1.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.todo1.todo1.model.User;
import com.todo1.todo1.repository.UserRepository;

import java.util.Map;
import java.util.LinkedHashMap;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
    origins = "https://to-do-management-system-frontend-c3oiuikdw-geetha-6394.vercel.app",
    allowCredentials = "true"
)
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    // Signup
    @PostMapping("/signup")
    public String signup(@RequestBody User user) {

        User existingUser =
                userRepository.findByEmail(user.getEmail());

        if (existingUser != null) {
            return "Email already registered";
        }

        userRepository.save(user);

        return "Signup successful";
    }

    // Login
    @PostMapping("/login")
    public String login(
            @RequestBody User user,
            HttpSession session) {

        User existingUser =
                userRepository.findByEmail(user.getEmail());

        if (existingUser == null) {
            return "User not found";
        }

        if (!existingUser.getPassword()
                .equals(user.getPassword())) {

            return "Invalid password";
        }

        session.setAttribute("userId", existingUser.getId());

        return "Login successful";
    }

    // Get logged-in user
    @GetMapping("/current-user")
    public Object getCurrentUser(HttpSession session) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            return "Not logged in";
        }

        User user = userRepository.findById(userId).orElse(null);

        if (user == null) {
            return "Not logged in";
        }

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("id", user.getId());
        result.put("name", user.getName());
        result.put("email", user.getEmail());

        return result;
    }

    // Logout
    @PostMapping("/logout")
    public String logout(HttpSession session) {

        session.invalidate();

        return "Logged out successfully";
    }

    // Forgot Password
    @PutMapping("/forgot-password")
    public String forgotPassword(@RequestBody User user) {

        User existingUser =
                userRepository.findByEmail(user.getEmail());

        if (existingUser == null) {
            return "Email not found";
        }

        existingUser.setPassword(user.getPassword());

        userRepository.save(existingUser);

        return "Password updated successfully";
    }
}
