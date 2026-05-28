package com.fullstack.GyMoney.Entity;

import jakarta.persistence.*;

@Entity
@Table(name = "plans")
public class Plan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private Double price;

    @Column(nullable = false)
    private Integer duration_days;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    //--- GETTER ---//


    public String getName() {
        return name;
    }

    public Double getPrice() {
        return price;
    }

    public Integer getDuration_days() {
        return duration_days;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    //--- SETTER ---//

    public void setName(String name) {
        this.name = name;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public void setDuration_days(Integer duration_days) {
        this.duration_days = duration_days;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
