package com.spendsmart.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class BudgetRequest {
    @NotBlank private String category;
    @NotNull @DecimalMin("1.0") private BigDecimal monthlyLimit;
    public String getCategory(){return category;} public void setCategory(String c){this.category=c;}
    public BigDecimal getMonthlyLimit(){return monthlyLimit;} public void setMonthlyLimit(BigDecimal m){this.monthlyLimit=m;}
}
