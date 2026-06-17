package com.tianze.finance.repository;

import com.tianze.finance.entity.CollaborationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CollaborationLogRepository extends JpaRepository<CollaborationLog, Integer> {
    List<CollaborationLog> findByProjectIdOrderByLogTimeAsc(Integer projectId);
}
