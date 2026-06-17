package com.tianze.finance.repository;

import com.tianze.finance.entity.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Integer> {
    List<ProjectMember> findByProjectId(Integer projectId);
    Optional<ProjectMember> findByProjectIdAndStudentId(Integer projectId, Integer studentId);
    List<ProjectMember> findByStudentId(Integer studentId);
}
