package com.fullstack.GyMoney.Controller;

import com.fullstack.GyMoney.Entity.Subscription;
import com.fullstack.GyMoney.Entity.Client;
import com.fullstack.GyMoney.Entity.Plan;
import com.fullstack.GyMoney.repository.SubscriptionRepository;
import com.fullstack.GyMoney.repository.ClientRepository;
import com.fullstack.GyMoney.repository.PlanRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/subs")
@RestController
@CrossOrigin("*")
public class SubscriptionController {
    private final SubscriptionRepository subscriptionRepository;
    private final ClientRepository clientRepository;
    private final PlanRepository planRepository;

    public SubscriptionController(SubscriptionRepository subscriptionRepository,
                                  ClientRepository clientRepository,
                                  PlanRepository planRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.clientRepository = clientRepository;
        this.planRepository = planRepository;
    }

    @GetMapping
    public List<Subscription> getAllSubscription(){
        return subscriptionRepository.findAll();
    }

    @GetMapping("/{clientId}")
    public Subscription getSubByClient(@PathVariable Long clientId) {
        return subscriptionRepository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Client Dont have Subs"));
    }

    @PostMapping
    public Subscription createSubscription(@RequestBody Subscription subscription) {
        // Fetch managed entities from database
        Client managedClient = clientRepository.findById(subscription.getClient().getId())
                .orElseThrow(() -> new RuntimeException("Client not found with id: " + subscription.getClient().getId()));

        Plan managedPlan = planRepository.findById(subscription.getPlan().getId())
                .orElseThrow(() -> new RuntimeException("Plan not found with id: " + subscription.getPlan().getId()));

        // Set managed entities
        subscription.setClient(managedClient);
        subscription.setPlan(managedPlan);

        // Save subscription
        return subscriptionRepository.save(subscription);
    }

    @PutMapping("/{id}")
    public Subscription updateSub(@PathVariable Long id, @RequestBody Subscription updatedSub) {
        return subscriptionRepository.findById(id)
                .map(sub -> {
                    sub.setPlan(updatedSub.getPlan());
                    sub.setUserId(updatedSub.getUserId());
                    sub.setStatus(updatedSub.getStatus());
                    return subscriptionRepository.save(sub);
                }).orElseThrow(() -> new RuntimeException("Subscription Not Found"));
    }

    @DeleteMapping("/{id}")
    public String deleteSub(@PathVariable Long id) {
        subscriptionRepository.deleteById(id);
        return "Subscription Deleted";
    }
}