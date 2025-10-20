package com.timesheet.config;

import com.timesheet.model.Project;
import com.timesheet.model.User;
import com.timesheet.repository.ProjectRepository;
import com.timesheet.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ProjectRepository projectRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) throws Exception {
        // Create default admin user if not exists
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User("admin", "admin@timesheet.com", "admin123", "Admin", "User");
            admin.setPassword(passwordEncoder.encode(admin.getPassword()));
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Default admin user created: admin/admin123");
        }
        
        // Create default user if not exists
        if (!userRepository.existsByUsername("user")) {
            User user = new User("user", "user@timesheet.com", "user123", "Test", "User");
            user.setPassword(passwordEncoder.encode(user.getPassword()));
            userRepository.save(user);
            System.out.println("Default user created: user/user123");
        }
        
        // Create default projects if not exist
        if (projectRepository.count() == 0) {
            Project project1 = new Project("Web Development", "Frontend and backend development tasks");
            projectRepository.save(project1);
            
            Project project2 = new Project("Mobile App", "Mobile application development");
            projectRepository.save(project2);
            
            Project project3 = new Project("DevOps", "Infrastructure and deployment tasks");
            projectRepository.save(project3);
            
            System.out.println("Default projects created");
        }
    }
}

