package com.spendsmart.repository;

import com.spendsmart.model.BudgetGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetGoalRepository extends JpaRepository<BudgetGoal, Long> {
    List<BudgetGoal> findByUserId(Long userId);
    Optional<BudgetGoal> findByUserIdAndCategory(Long userId, String category);
    boolean existsByUserIdAndCategory(Long userId, String category);
}
