package com.fullstack.GyMoney.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.fullstack.GyMoney.Entity.Subscription;
import java.util.Optional;

public interface SubscriptionRepository extends JpaRepository <Subscription, Long> {
    Optional<Subscription> findByClientId(Long clientId);
}
