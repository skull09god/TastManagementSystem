package com.example.demo.service.admin;

import com.example.demo.dto.CommentDto;
import com.example.demo.dto.TaskDto;
import com.example.demo.dto.UserDto;

import java.util.List;

public interface AdminService {
    List<UserDto> getUsers();
    TaskDto createTask(TaskDto taskDto);
    List<TaskDto> getAllTasks();
    void deleteTask(Long id);
    TaskDto getTaskById(Long id);
    TaskDto updateTask(Long id, TaskDto taskDto);
    List<TaskDto> searchTaskByTitle(String title);
    CommentDto createComment(Long taskId, String content);
    List<CommentDto> getCommentsByTaskId(Long taskId);
}
