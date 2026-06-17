package com.tianze.finance.dto;

import java.util.List;
import java.util.Map;

public class FinancialReportDTO {

    private String projectName;
    private String reportType;
    private String generatedTime;
    private List<Map<String, Object>> rows;

    public FinancialReportDTO() {
    }

    public FinancialReportDTO(String projectName, String reportType, String generatedTime, List<Map<String, Object>> rows) {
        this.projectName = projectName;
        this.reportType = reportType;
        this.generatedTime = generatedTime;
        this.rows = rows;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public String getReportType() {
        return reportType;
    }

    public void setReportType(String reportType) {
        this.reportType = reportType;
    }

    public String getGeneratedTime() {
        return generatedTime;
    }

    public void setGeneratedTime(String generatedTime) {
        this.generatedTime = generatedTime;
    }

    public List<Map<String, Object>> getRows() {
        return rows;
    }

    public void setRows(List<Map<String, Object>> rows) {
        this.rows = rows;
    }
}
