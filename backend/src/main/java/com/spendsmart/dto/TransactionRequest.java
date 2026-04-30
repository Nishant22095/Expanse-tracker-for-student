package com.spendsmart.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class TransactionRequest {
    @NotBlank private String type;
    @NotBlank @Size(min=2,max=200) private String description;
    @NotNull @DecimalMin("0.01") private BigDecimal amount;
    @NotBlank private String category;
    @NotNull private LocalDate date;
    private String note;

    public String getType(){return type;} public void setType(String t){this.type=t;}
    public String getDescription(){return description;} public void setDescription(String d){this.description=d;}
    public BigDecimal getAmount(){return amount;} public void setAmount(BigDecimal a){this.amount=a;}
    public String getCategory(){return category;} public void setCategory(String c){this.category=c;}
    public LocalDate getDate(){return date;} public void setDate(LocalDate d){this.date=d;}
    public String getNote(){return note;} public void setNote(String n){this.note=n;}
}
