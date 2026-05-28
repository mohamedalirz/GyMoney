package com.fullstack.GyMoney.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.fullstack.GyMoney.Entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
}
