package com.finance.tracker.service;

import com.finance.tracker.dto.AuthResponse;
import com.finance.tracker.dto.ProfileUpdateRequest;
import com.finance.tracker.model.User;
import com.finance.tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse updateProfile(User currentUser, ProfileUpdateRequest request) {
        // If email has changed, check if the new email is already taken
        if (!currentUser.getEmail().equals(request.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new IllegalArgumentException("Email already registered: " + request.getEmail());
            }
            currentUser.setEmail(request.getEmail());
        }

        currentUser.setFullName(request.getFullName());
        currentUser.setCurrency(request.getCurrency());

        if (StringUtils.hasText(request.getPassword())) {
            currentUser.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        userRepository.save(currentUser);

        return AuthResponse.builder()
                .token(null) // Token doesn't need to be refreshed unless email/password changes break the token
                .fullName(currentUser.getFullName())
                .email(currentUser.getEmail())
                .currency(currentUser.getCurrency())
                .build();
    }
}
