package com.example.demo.service.auth;

import com.example.demo.dto.SignupRequest;
import com.example.demo.dto.UserDto;

public interface AuthService {

    UserDto signupUser(SignupRequest signupRequest);

    boolean hasUserWithEmail(String email);
}
