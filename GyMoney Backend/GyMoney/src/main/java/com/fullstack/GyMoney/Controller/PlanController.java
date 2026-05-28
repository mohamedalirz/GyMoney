package com.fullstack.GyMoney.Controller;

import com.fullstack.GyMoney.Entity.Plan;
import com.fullstack.GyMoney.repository.PlanRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/plans")
@RestController
@CrossOrigin("*")
public class PlanController {
    private final PlanRepository planRepository;

    public PlanController(PlanRepository planRepository){
        this.planRepository = planRepository;
    }

    @GetMapping("/user/{userId}")
    public List<Plan> getPlansByUser(@PathVariable Long userId){
        return planRepository.findByUserId(userId);
    }

    @PostMapping("/user")
    public Plan createPlan(@RequestBody Plan plan){
        return planRepository.save(plan);
    }

    @PutMapping("/{id}")
    public Plan updatePlan(@RequestBody Plan UpdatedPlan, @PathVariable Long id){
        return planRepository.findById(id)
                .map(plan -> {
                    plan.setName(UpdatedPlan.getName());
                    plan.setPrice(UpdatedPlan.getPrice());
                    plan.setDuration_days(UpdatedPlan.getDuration_days());
                    return planRepository.save(plan);
                }).orElseThrow(() -> new RuntimeException("Plan Not Found"));
    }

    @DeleteMapping("/{id}")
    public String deletePlan(@PathVariable Long id){
        planRepository.deleteById(id);
        return "Plan Deleted";
    }
}
