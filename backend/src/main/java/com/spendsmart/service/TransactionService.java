package com.spendsmart.service;

import com.spendsmart.dto.*;
import com.spendsmart.model.*;
import com.spendsmart.model.Transaction.TransactionType;
import com.spendsmart.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    @Autowired private TransactionRepository transactionRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private BudgetGoalRepository budgetGoalRepository;

    // ---- Add Transaction ----
    @Transactional
    public Transaction addTransaction(String email, TransactionRequest req) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Transaction tx = new Transaction();
        tx.setUser(user);
        tx.setType(TransactionType.valueOf(req.getType().toUpperCase()));
        tx.setDescription(req.getDescription());
        tx.setAmount(req.getAmount());
        tx.setCategory(req.getCategory());
        tx.setDate(req.getDate());
        tx.setNote(req.getNote());
        return transactionRepository.save(tx);
    }

    // ---- Get All Transactions ----
    public List<Transaction> getAllTransactions(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return transactionRepository.findByUserIdOrderByDateDescCreatedAtDesc(user.getId());
    }

    // ---- Get Transactions by Period ----
    public List<Transaction> getTransactionsByPeriod(String email, String period) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        LocalDate now = LocalDate.now();
        LocalDate start;
        switch (period.toLowerCase()) {
            case "week":  start = now.minusDays(7); break;
            case "month": start = now.withDayOfMonth(1); break;
            case "year":  start = now.withDayOfYear(1); break;
            default:      return transactionRepository.findByUserIdOrderByDateDescCreatedAtDesc(user.getId());
        }
        return transactionRepository.findByUserIdAndDateBetweenOrderByDateDesc(user.getId(), start, now);
    }

    // ---- Delete Transaction ----
    @Transactional
    public void deleteTransaction(String email, Long txId) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Transaction tx = transactionRepository.findById(txId)
            .orElseThrow(() -> new RuntimeException("Transaction not found"));
        if (!tx.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }
        transactionRepository.delete(tx);
    }

    // ---- Get Summary ----
    public SummaryResponse getSummary(String email, String period) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Long uid = user.getId();
        LocalDate now = LocalDate.now();

        BigDecimal totalIncome, totalExpense;
        Map<String, BigDecimal> catMap = new LinkedHashMap<>();

        if (period == null || period.equals("all")) {
            totalIncome  = transactionRepository.sumByUserIdAndType(uid, TransactionType.INCOME);
            totalExpense = transactionRepository.sumByUserIdAndType(uid, TransactionType.EXPENSE);
            List<Object[]> cats = transactionRepository.sumExpenseByCategory(uid);
            for (Object[] row : cats) catMap.put((String)row[0], (BigDecimal)row[1]);
        } else {
            LocalDate start;
            switch (period.toLowerCase()) {
                case "week":  start = now.minusDays(7); break;
                case "month": start = now.withDayOfMonth(1); break;
                default:      start = LocalDate.of(2000,1,1);
            }
            totalIncome  = transactionRepository.sumByUserIdAndTypeAndDateBetween(uid, TransactionType.INCOME,  start, now);
            totalExpense = transactionRepository.sumByUserIdAndTypeAndDateBetween(uid, TransactionType.EXPENSE, start, now);
            List<Object[]> cats = transactionRepository.sumExpenseByCategoryAndDateBetween(uid, start, now);
            for (Object[] row : cats) catMap.put((String)row[0], (BigDecimal)row[1]);
        }

        // Monthly data (last 6 months)
        List<Object[]> rawMonthly = transactionRepository.getMonthlyData(uid);
        Map<String, SummaryResponse.MonthlyData> monthlyMap = new LinkedHashMap<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM yy");
        for (Object[] row : rawMonthly) {
            int year  = ((Number) row[0]).intValue();
            int month = ((Number) row[1]).intValue();
            String key = LocalDate.of(year, month, 1).format(fmt);
            String type = (String) row[2];
            BigDecimal amt = (BigDecimal) row[3];
            SummaryResponse.MonthlyData md = monthlyMap.computeIfAbsent(key, k -> {
                SummaryResponse.MonthlyData m = new SummaryResponse.MonthlyData();
                m.setMonth(k); m.setIncome(BigDecimal.ZERO); m.setExpense(BigDecimal.ZERO);
                return m;
            });
            if ("INCOME".equals(type))  md.setIncome(amt);
            else                         md.setExpense(amt);
        }
        List<SummaryResponse.MonthlyData> monthlyList = new ArrayList<>(monthlyMap.values());
        if (monthlyList.size() > 6) monthlyList = monthlyList.subList(monthlyList.size() - 6, monthlyList.size());

        SummaryResponse summary = new SummaryResponse();
        summary.setTotalIncome(totalIncome);
        summary.setTotalExpense(totalExpense);
        summary.setBalance(totalIncome.subtract(totalExpense));
        summary.setTransactionCount(transactionRepository.countByUserId(uid));
        summary.setExpenseByCategory(catMap);
        summary.setMonthlyData(monthlyList);
        return summary;
    }

    // ---- Budget Goals ----
    @Transactional
    public BudgetGoal saveBudgetGoal(String email, BudgetRequest req) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        BudgetGoal goal = budgetGoalRepository
            .findByUserIdAndCategory(user.getId(), req.getCategory())
            .orElse(new BudgetGoal());
        goal.setUser(user);
        goal.setCategory(req.getCategory());
        goal.setMonthlyLimit(req.getMonthlyLimit());
        return budgetGoalRepository.save(goal);
    }

    public List<BudgetGoal> getBudgetGoals(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return budgetGoalRepository.findByUserId(user.getId());
    }

    @Transactional
    public void deleteBudgetGoal(String email, Long bgId) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        BudgetGoal goal = budgetGoalRepository.findById(bgId)
            .orElseThrow(() -> new RuntimeException("Budget goal not found"));
        if (!goal.getUser().getId().equals(user.getId())) throw new RuntimeException("Unauthorized");
        budgetGoalRepository.delete(goal);
    }
}
