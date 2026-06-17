package com.tianze.finance.dto;

public class LoginResponse {

    private Integer id;
    private String username;
    private String userRole;
    private String realName;

    public LoginResponse() {
    }

    public LoginResponse(Integer id, String username, String userRole, String realName) {
        this.id = id;
        this.username = username;
        this.userRole = userRole;
        this.realName = realName;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getUserRole() {
        return userRole;
    }

    public void setUserRole(String userRole) {
        this.userRole = userRole;
    }

    public String getRealName() {
        return realName;
    }

    public void setRealName(String realName) {
        this.realName = realName;
    }
}
