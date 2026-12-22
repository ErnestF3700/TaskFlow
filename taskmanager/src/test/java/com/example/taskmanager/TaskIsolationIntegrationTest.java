
package com.example.taskmanager;

import com.example.taskmanager.entity.Role;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.model.Task;
import com.example.taskmanager.repository.TaskRepository;
import com.example.taskmanager.repository.UserRepository;
import com.example.taskmanager.service.JwtService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.containers.PostgreSQLContainer;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@Testcontainers
@SpringBootTest
@AutoConfigureMockMvc
class TaskIsolationIntegrationTest {

        @Container
        static final PostgreSQLContainer<?> postgres = new PostgreSQLContainer("postgres:17-alpine")
                        .withDatabaseName("taskmanager_test")
                        .withUsername("testuser")
                        .withPassword("testpassword");

        @DynamicPropertySource
        static void configureProperties(DynamicPropertyRegistry registry) {
                registry.add("spring.datasource.url", postgres::getJdbcUrl);
                registry.add("spring.datasource.username", postgres::getUsername);
                registry.add("spring.datasource.password", postgres::getPassword);
                registry.add("spring.datasource.driver-class-name",
                                () -> "org.postgresql.Driver");

                registry.add("spring.jpa.hibernate.ddl-auto", () -> "create-drop");

                registry.add("jwt.secret", () -> "VGhpc0lzQVNlY3JldEtleUZvclRlc3RzMTIzNDU2Nzg5MDE=");
                registry.add("jwt.expiration-ms", () -> "86400000");
        }

        @Autowired
        private MockMvc mockMvc;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private TaskRepository taskRepository;

        @Autowired
        private JwtService jwtService;

        @Autowired
        private JdbcTemplate jdbcTemplate;

        private User userA;
        private User userB;

        private String tokenA;
        private String tokenB;

        private Task taskA;
        private Task taskB;

        @BeforeEach
        void setUp() {
                taskRepository.deleteAll();
                userRepository.deleteAll();

                userA = userRepository.saveAndFlush(
                                new User("userA", "userA@test.local",
                                                "password", Role.USER));

                userB = userRepository.saveAndFlush(
                                new User("userB", "userB@test.local",
                                                "password", Role.USER));

                tokenA = jwtService.generateToken(userA.getEmail());
                tokenB = jwtService.generateToken(userB.getEmail());

                taskA = new Task(null, "Task A", "Owned by A", false);
                taskA.setUser(userA);
                taskA = taskRepository.saveAndFlush(taskA);

                taskB = new Task(null, "Task B", "Owned by B", false);
                taskB.setUser(userB);
                taskB = taskRepository.saveAndFlush(taskB);
        }

        @Test
        void userShouldSeeOnlyOwnTasks() throws Exception {
                mockMvc.perform(get("/api/tasks")
                                .header("Authorization", "Bearer " + tokenA))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.length()").value(1))
                                .andExpect(jsonPath("$[0].title").value("Task A"));
        }

        @Test
        void userShouldNotSeeAnotherUsersTask() throws Exception {
                mockMvc.perform(get("/api/tasks/" + taskB.getId())
                                .header("Authorization", "Bearer " + tokenA))
                                .andExpect(status().isNotFound());
        }

        @Test
        void userShouldNotUpdateAnotherUsersTask() throws Exception {
                mockMvc.perform(put("/api/tasks/" + taskB.getId())
                                .header("Authorization", "Bearer " + tokenA)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                                {
                                                    "title": "HACKED",
                                                    "description": "Unauthorized",
                                                    "completed": true
                                                }
                                                """))
                                .andExpect(status().isNotFound());

                Task unchanged = taskRepository.findById(taskB.getId())
                                .orElseThrow();

                assertEquals("Task B", unchanged.getTitle());
        }

        @Test
        void userShouldUpdateOwnTask() throws Exception {
                mockMvc.perform(put("/api/tasks/" + taskA.getId())
                                .header("Authorization", "Bearer " + tokenA)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                                {
                                                    "title": "Updated Task A",
                                                    "description": "Updated",
                                                    "completed": true
                                                }
                                                """))
                                .andExpect(status().isOk())
                                .andExpect(jsonPath("$.title").value("Updated Task A"));
        }

        @Test
        void userShouldNotDeleteAnotherUsersTask() throws Exception {
                mockMvc.perform(delete("/api/tasks/" + taskB.getId())
                                .header("Authorization", "Bearer " + tokenA))
                                .andExpect(status().isNotFound());

                assertTrue(taskRepository.findById(taskB.getId()).isPresent());
        }

        @Test
        void userShouldDeleteOwnTask() throws Exception {
                mockMvc.perform(delete("/api/tasks/" + taskA.getId())
                                .header("Authorization", "Bearer " + tokenA))
                                .andExpect(status().isNoContent());

                assertTrue(taskRepository.findById(taskA.getId()).isEmpty());
        }

        @Test
        void createdTaskShouldBelongToAuthenticatedUser() throws Exception {
                mockMvc.perform(post("/api/tasks")
                                .header("Authorization", "Bearer " + tokenA)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                                {
                                                    "title": "New Task",
                                                    "description": "Created by user A"
                                                }
                                                """))
                                .andExpect(status().isCreated())
                                .andExpect(jsonPath("$.title").value("New Task"));

                assertEquals(2, taskRepository.findAllByUserId(userA.getId()).size());
                assertEquals(1, taskRepository.findAllByUserId(userB.getId()).size());
        }

        @Test
        void postgresShouldRejectTaskWithoutUserId() {
                assertThrows(DataIntegrityViolationException.class, () -> jdbcTemplate.update("""
                                INSERT INTO tasks (title, description, completed)
                                VALUES (?, ?, ?)
                                """,
                                "Invalid Task",
                                "No owner",
                                false));
        }

        @Test
        void postgresShouldRejectNonExistingUserId() {
                assertThrows(DataIntegrityViolationException.class, () -> jdbcTemplate.update("""
                                INSERT INTO tasks
                                    (title, description, completed, user_id)
                                VALUES (?, ?, ?, ?)
                                """,
                                "Invalid Task",
                                "Unknown owner",
                                false,
                                999999L));
        }

        @Test
        void requestWithoutTokenShouldBeRejected() throws Exception {
                mockMvc.perform(get("/api/tasks"))
                                .andExpect(status().isForbidden());
        }

        @Test
        void requestWithInvalidTokenShouldBeRejected() throws Exception {
                mockMvc.perform(get("/api/tasks")
                                .header("Authorization", "Bearer invalid.token.value"))
                                .andExpect(status().isForbidden());
        }

        @Test
        void requestWithExpiredTokenShouldBeRejected() throws Exception {
                String expiredToken = io.jsonwebtoken.Jwts.builder()
                                .subject(userA.getEmail())
                                .issuedAt(new java.util.Date(System.currentTimeMillis() - 120000))
                                .expiration(new java.util.Date(System.currentTimeMillis() - 60000))
                                .signWith(
                                                io.jsonwebtoken.security.Keys.hmacShaKeyFor(
                                                                io.jsonwebtoken.io.Decoders.BASE64.decode(
                                                                                "VGhpc0lzQVNlY3JldEtleUZvclRlc3RzMTIzNDU2Nzg5MDE=")))
                                .compact();

                mockMvc.perform(get("/api/tasks")
                                .header("Authorization", "Bearer " + expiredToken))
                                .andExpect(status().isForbidden());
        }

        @Test
        void requestWithModifiedJwtSignatureShouldBeRejected() throws Exception {
                String validToken = tokenA;
                String modifiedToken = validToken.substring(0, validToken.length() - 2) + "xx";

                mockMvc.perform(get("/api/tasks")
                                .header("Authorization", "Bearer " + modifiedToken))
                                .andExpect(status().isForbidden());
        }
}
