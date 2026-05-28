package com.fullstack.GyMoney.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.fullstack.GyMoney.Entity.Client;

public interface ClientRepository extends JpaRepository<Client, Long> {
}
