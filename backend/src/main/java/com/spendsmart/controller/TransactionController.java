package com.spendsmart.controller;

import com.spendsmart.dto.*;
import com.spendsmart.model.*;
import com.spendsmart.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    // GET all transactions (optionally filtered by period: all|week|month|year)
    @GetMapping
    public ResponseEntity<?> getTransactions(
            Authentication auth,
            @RequestParam(defaultValue = "all") String period) {
        try {
            List<Transaction> txs = transactionService.getTransactionsByPeriod(auth.getName(), period);
            return ResponseEntity.ok(txs);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    // POST add a transaction
    @PostMapping
    public ResponseEntity<?> addTransaction(
            Authentication auth,
            @Valid @RequestBody TransactionRequest req) {
        try {
            Transaction tx = transactionService.addTransaction(auth.getName(), req);
            return ResponseEntity.ok(new ApiResponse(true, "Transaction added", tx));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    // DELETE a transaction
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTransaction(
            Authentication auth,
            @PathVariable Long id) {
        try {
            transactionService.deleteTransaction(auth.getName(), id);
            return ResponseEntity.ok(new ApiResponse(true, "Transaction deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    // GET summary / calculated balance
    @GetMapping("/summary")
    public ResponseEntity<?> getSummary(
            Authentication auth,
            @RequestParam(defaultValue = "all") String period) {
        try {
            SummaryResponse summary = transactionService.getSummary(auth.getName(), period);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    // GET budget goals
    @GetMapping("/budgets")
    public ResponseEntity<?> getBudgets(Authentication auth) {
        try {
            List<BudgetGoal> goals = transactionService.getBudgetGoals(auth.getName());
            return ResponseEntity.ok(goals);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    // POST set a budget goal
    @PostMapping("/budgets")
    public ResponseEntity<?> setBudget(
            Authentication auth,
            @Valid @RequestBody BudgetRequest req) {
        try {
            BudgetGoal goal = transactionService.saveBudgetGoal(auth.getName(), req);
            return ResponseEntity.ok(new ApiResponse(true, "Budget goal saved", goal));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    // DELETE budget goal
    @DeleteMapping("/budgets/{id}")
    public ResponseEntity<?> deleteBudget(
            Authentication auth,
            @PathVariable Long id) {
        try {
            transactionService.deleteBudgetGoal(auth.getName(), id);
            return ResponseEntity.ok(new ApiResponse(true, "Budget goal deleted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }
}
