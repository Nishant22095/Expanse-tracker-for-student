package com.spendsmart.config;

import com.spendsmart.model.Transaction;
import com.spendsmart.model.Transaction.TransactionType;
import com.spendsmart.model.User;
import com.spendsmart.model.BudgetGoal;
import com.spendsmart.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private TransactionRepository transactionRepository;
    @Autowired private BudgetGoalRepository budgetGoalRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Seed demo user
        if (!userRepository.existsByEmail("demo@uni.edu")) {
            User user = new User();
            user.setName("Priya Sharma");
            user.setEmail("demo@uni.edu");
            user.setPassword(passwordEncoder.encode("demo123"));
            user.setCollegeName("IIT Delhi");
            userRepository.save(user);

            LocalDate now = LocalDate.now();

            // Income transactions
            seedTx(user, TransactionType.INCOME, "Monthly Allowance",     8000, "Allowance",    now);
            seedTx(user, TransactionType.INCOME, "Scholarship Stipend",   5000, "Scholarship",   now.minusDays(5));
            seedTx(user, TransactionType.INCOME, "Tutoring Income",       1500, "Part-time Job", now.minusDays(8));
            seedTx(user, TransactionType.INCOME, "Freelance Design Work", 2500, "Freelance",     now.minusDays(15));
            seedTx(user, TransactionType.INCOME, "Hackathon Prize",       3000, "Prize/Reward",  now.minusDays(20));

            // Expense transactions
            seedTx(user, TransactionType.EXPENSE, "Hostel Mess Charges",  2200, "Food",          now.minusDays(1));
            seedTx(user, TransactionType.EXPENSE, "Metro Monthly Pass",    500, "Transport",     now.minusDays(2));
            seedTx(user, TransactionType.EXPENSE, "Algorithm Textbook",    650, "Education",     now.minusDays(3));
            seedTx(user, TransactionType.EXPENSE, "Movie Night",           350, "Entertainment", now.minusDays(4));
            seedTx(user, TransactionType.EXPENSE, "Cold & Flu Meds",       180, "Health",        now.minusDays(5));
            seedTx(user, TransactionType.EXPENSE, "Grocery Shopping",      420, "Shopping",      now.minusDays(6));
            seedTx(user, TransactionType.EXPENSE, "Electricity Bill",      890, "Utilities",     now.minusDays(7));
            seedTx(user, TransactionType.EXPENSE, "Pizza Dinner",          320, "Food",          now.minusDays(9));
            seedTx(user, TransactionType.EXPENSE, "New Sneakers",         1100, "Shopping",      now.minusDays(12));
            seedTx(user, TransactionType.EXPENSE, "Lab Report Printing",   120, "Education",     now.minusDays(14));

            // Budget goals
            seedBudget(user, "Food",          3000);
            seedBudget(user, "Entertainment",  800);
            seedBudget(user, "Shopping",      1500);

            System.out.println("✓ Demo data seeded. Login: demo@uni.edu / demo123");
        }
    }

    private void seedTx(User user, TransactionType type, String desc, double amount, String cat, LocalDate date) {
        Transaction tx = new Transaction();
        tx.setUser(user); tx.setType(type); tx.setDescription(desc);
        tx.setAmount(BigDecimal.valueOf(amount)); tx.setCategory(cat); tx.setDate(date);
        transactionRepository.save(tx);
    }

    private void seedBudget(User user, String category, double limit) {
        BudgetGoal bg = new BudgetGoal();
        bg.setUser(user); bg.setCategory(category);
        bg.setMonthlyLimit(BigDecimal.valueOf(limit));
        budgetGoalRepository.save(bg);
    }
}
