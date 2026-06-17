package com.tianze.finance.service;

import com.tianze.finance.entity.UserAccount;
import com.tianze.finance.repository.UserAccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class UserAccountService {

    private final UserAccountRepository userAccountRepository;

    @Autowired
    public UserAccountService(UserAccountRepository userAccountRepository) {
        this.userAccountRepository = userAccountRepository;
    }

    public Optional<UserAccount> login(String username, String password) {
        return userAccountRepository.findByUsername(username)
                .filter(user -> user.getPassword().equals(password));
    }

    public List<UserAccount> getAllStudents() {
        return userAccountRepository.findAll().stream()
                .filter(user -> "STUDENT".equals(user.getUserRole()))
                .collect(Collectors.toList());
    }
}
