package com.tianze.finance.repository;

import com.tianze.finance.entity.FinanceProject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FinanceProjectRepository extends JpaRepository<FinanceProject, Integer> {
    List<FinanceProject> findByCreatorId(Integer creatorId);
}
