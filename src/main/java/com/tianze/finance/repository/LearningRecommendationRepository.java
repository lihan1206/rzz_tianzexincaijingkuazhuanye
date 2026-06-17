package com.tianze.finance.repository;

import com.tianze.finance.entity.LearningRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LearningRecommendationRepository extends JpaRepository<LearningRecommendation, Integer> {
    List<LearningRecommendation> findByStudentIdOrderByPriorityLevelAsc(Integer studentId);
}
