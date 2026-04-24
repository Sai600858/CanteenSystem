package com.example.CanteenSystem.dto;

import com.example.CanteenSystem.model.MealType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class VoucherCreateReq {
    @NotNull(message = "Amount is required")
    private Double amount;
    
    @NotBlank(message = "Examiner Type is required")
    private String examinerType;
    
    private Integer count;
    
    @NotBlank(message = "Professor Name is required")
    private String professorName;
    
    @NotBlank(message = "Professor Email is required")
    @Email(message = "Invalid email format")
    private String professorEmail;
    
    @NotNull(message = "Meal Type is required")
    private MealType mealType;
    
    @NotNull(message = "Start Time is required")
    private LocalDateTime startTime;
    
    @NotNull(message = "End Time is required")
    private LocalDateTime endTime;

    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }
    public String getExaminerType() { return examinerType; }
    public void setExaminerType(String examinerType) { this.examinerType = examinerType; }
    public Integer getCount() { return count; }
    public void setCount(Integer count) { this.count = count; }
    public String getProfessorName() { return professorName; }
    public void setProfessorName(String professorName) { this.professorName = professorName; }
    public String getProfessorEmail() { return professorEmail; }
    public void setProfessorEmail(String professorEmail) { this.professorEmail = professorEmail; }
    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }
    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
}
