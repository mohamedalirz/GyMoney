package com.fullstack.GyMoney.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fullstack.GyMoney.Entity.Plan;
import java.util.List;

public interface PlanRepository extends JpaRepository <Plan, Long> {
    List<Plan> findByUserId(Long userId);
}
