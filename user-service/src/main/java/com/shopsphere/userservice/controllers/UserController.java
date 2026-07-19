package com.shopsphere.userservice.controllers;


import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @GetMapping("/me")
    public ResponseEntity<Map<String , Object>> getCurrentUser(@AuthenticationPrincipal Jwt jwt){

        Map<String , Object> userProfile = new HashMap<>();

        userProfile.put("id", jwt.getSubject());
        userProfile.put("email", jwt.getClaimAsString("email"));
        userProfile.put("name", jwt.getClaimAsString("given_name"));
        userProfile.put("picture", jwt.getClaimAsString("picture"));

        return ResponseEntity.ok(userProfile);

    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('ARTIST')")
    public ResponseEntity<Map<String, Object>> updateProfile(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Map<String, Object> profileUpdateRequest) {

        Map<String, Object> response = new HashMap<>();
        response.put("status", "SUCCESS");
        response.put("message", "Profile updated successfully");
        response.put("userId", jwt.getSubject());
        response.put("payloadReceived", profileUpdateRequest);

        return ResponseEntity.ok(response);
    }
}
