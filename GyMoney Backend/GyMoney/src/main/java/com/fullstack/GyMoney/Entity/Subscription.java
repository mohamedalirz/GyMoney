package com.fullstack.GyMoney.Entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "subscriptions")
public class Subscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "start_date")
    private LocalDateTime startDate = LocalDateTime.now();

    @Column(name = "end_date")
    private LocalDateTime endDate;

    @Column(nullable = false)
    private String status;

    @Column(name = "user_id", nullable = false)  // Add this field
    private Long userId;

    @ManyToOne
    @JoinColumn(name = "client_id")
    private Client client;

    @ManyToOne
    @JoinColumn(name = "plan_id")
    private Plan plan;

    @PrePersist
    @PreUpdate
    private void calculateEndDateAndStatus() {
        if (startDate != null && plan != null && plan.getDuration_days() != null) {
            // Calculate end date
            this.endDate = startDate.plusDays(plan.getDuration_days());

            // Auto-set status based on current date
            if (LocalDateTime.now().isAfter(this.endDate)) {
                this.status = "EXPIRED";
            } else if (this.status == null || this.status.isEmpty()) {
                this.status = "ACTIVE";
            }
        }
    }

    public boolean isActive() {
        return "ACTIVE".equals(status) &&
                LocalDateTime.now().isBefore(endDate);
    }

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDateTime startDate) {
        this.startDate = startDate;
    }

    public LocalDateTime getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDateTime endDate) {
        this.endDate = endDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Client getClient() {
        return client;
    }

    public void setClient(Client client) {
        this.client = client;
    }

    public Plan getPlan() {
        return plan;
    }

    public void setPlan(Plan plan) {
        this.plan = plan;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
