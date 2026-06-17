package com.tianze.finance.repository;

import com.tianze.finance.entity.BusinessTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BusinessTaskRepository extends JpaRepository<BusinessTask, Integer> {
    List<BusinessTask> findByProjectIdOrderBySortOrderAsc(Integer projectId);
}
