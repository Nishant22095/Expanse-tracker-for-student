package com.spendsmart.dto;

public class AuthResponse {
    private String token;
    private String type="Bearer";
    private Long userId;
    private String name;
    private String email;
    private String collegeName;

    public AuthResponse(String token, Long userId, String name, String email, String collegeName){
        this.token=token; this.userId=userId; this.name=name; this.email=email; this.collegeName=collegeName;
    }
    public String getToken(){return token;}
    public String getType(){return type;}
    public Long getUserId(){return userId;}
    public String getName(){return name;}
    public String getEmail(){return email;}
    public String getCollegeName(){return collegeName;}
}
