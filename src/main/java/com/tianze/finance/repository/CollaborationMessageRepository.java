package com.tianze.finance.repository;

import com.tianze.finance.entity.CollaborationMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CollaborationMessageRepository extends JpaRepository<CollaborationMessage, Integer> {
    List<CollaborationMessage> findByProjectIdOrderBySendTimeAsc(Integer projectId);
}
