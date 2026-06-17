package com.tianze.finance.repository;

import com.tianze.finance.entity.VoucherEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VoucherEntryRepository extends JpaRepository<VoucherEntry, Integer> {
    List<VoucherEntry> findByVoucherId(Integer voucherId);
}
