package com.tianze.finance.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class VoucherEntryDTO {

    @NotBlank(message = "科目代码不能为空")
    private String accountCode;

    @NotBlank(message = "科目名称不能为空")
    private String accountName;

    @NotBlank(message = "借贷方向不能为空")
    private String direction;

    @NotNull(message = "发生额不能为空")
    private BigDecimal amount;

    public VoucherEntryDTO() {
    }

    public VoucherEntryDTO(String accountCode, String accountName, String direction, BigDecimal amount) {
        this.accountCode = accountCode;
        this.accountName = accountName;
        this.direction = direction;
        this.amount = amount;
    }

    public String getAccountCode() {
        return accountCode;
    }

    public void setAccountCode(String accountCode) {
        this.accountCode = accountCode;
    }

    public String getAccountName() {
        return accountName;
    }

    public void setAccountName(String accountName) {
        this.accountName = accountName;
    }

    public String getDirection() {
        return direction;
    }

    public void setDirection(String direction) {
        this.direction = direction;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
