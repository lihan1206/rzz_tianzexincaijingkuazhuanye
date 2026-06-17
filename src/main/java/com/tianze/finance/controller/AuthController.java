package com.tianze.finance.controller;

import com.tianze.finance.dto.ApiResponse;
import com.tianze.finance.dto.LoginRequest;
import com.tianze.finance.dto.LoginResponse;
import com.tianze.finance.entity.UserAccount;
import com.tianze.finance.service.UserAccountService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserAccountService userAccountService;

    @Autowired
    public AuthController(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        Optional<UserAccount> userOpt = userAccountService.login(request.getUsername(), request.getPassword());
        if (userOpt.isPresent()) {
            UserAccount user = userOpt.get();
            LoginResponse response = new LoginResponse(
                    user.getId(),
                    user.getUsername(),
                    user.getUserRole(),
                    user.getRealName()
            );
            return ResponseEntity.ok(ApiResponse.success("登录成功", response));
        } else {
            return ResponseEntity.status(401).body(ApiResponse.fail("账号或密码不正确"));
        }
    }

    @GetMapping("/students")
    public ResponseEntity<ApiResponse<List<UserAccount>>> getStudents() {
        List<UserAccount> students = userAccountService.getAllStudents();
        return ResponseEntity.ok(ApiResponse.success(students));
    }
}
