package com.tianze.finance.repository;

import com.tianze.finance.entity.FinancialVoucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FinancialVoucherRepository extends JpaRepository<FinancialVoucher, Integer> {
    List<FinancialVoucher> findByProjectId(Integer projectId);
    Optional<FinancialVoucher> findByTaskId(Integer taskId);
}
