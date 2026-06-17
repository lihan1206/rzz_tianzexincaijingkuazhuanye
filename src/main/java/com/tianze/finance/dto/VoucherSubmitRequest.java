package com.tianze.finance.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class VoucherSubmitRequest {

    @NotBlank(message = "摘要不能为空")
    private String summary;

    @NotEmpty(message = "凭证分录不能为空")
    @Valid
    private List<VoucherEntryDTO> entries;

    public VoucherSubmitRequest() {
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public List<VoucherEntryDTO> getEntries() {
        return entries;
    }

    public void setEntries(List<VoucherEntryDTO> entries) {
        this.entries = entries;
    }
}
