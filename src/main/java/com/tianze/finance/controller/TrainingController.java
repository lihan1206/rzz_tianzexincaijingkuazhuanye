package com.tianze.finance.controller;

import com.tianze.finance.dto.*;
import com.tianze.finance.entity.*;
import com.tianze.finance.service.PracticalTrainingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class TrainingController {

    private final PracticalTrainingService practicalTrainingService;

    @Autowired
    public TrainingController(PracticalTrainingService practicalTrainingService) {
        this.practicalTrainingService = practicalTrainingService;
    }

    @GetMapping("/projects/{projectId}/membership/{studentId}")
    public ResponseEntity<ApiResponse<ProjectMember>> getMembership(
            @PathVariable Integer projectId,
            @PathVariable Integer studentId) {
        return practicalTrainingService.getMembership(projectId, studentId)
                .map(m -> ResponseEntity.ok(ApiResponse.success(m)))
                .orElse(ResponseEntity.ok(ApiResponse.fail("未在本项目中分配角色")));
    }

    @GetMapping("/projects/{projectId}/tasks")
    public ResponseEntity<ApiResponse<List<BusinessTask>>> getTasks(@PathVariable Integer projectId) {
        List<BusinessTask> tasks = practicalTrainingService.getTasks(projectId);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    @GetMapping("/projects/{projectId}/tasks/{taskId}/voucher")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getVoucherByTask(
            @PathVariable Integer projectId,
            @PathVariable Integer taskId) {
        Optional<FinancialVoucher> voucherOpt = practicalTrainingService.getVoucherByTask(taskId);
        if (voucherOpt.isPresent()) {
            FinancialVoucher voucher = voucherOpt.get();
            List<VoucherEntry> entries = practicalTrainingService.getVoucherEntries(voucher.getId());
            Map<String, Object> data = new HashMap<>();
            data.put("voucher", voucher);
            data.put("entries", entries);
            return ResponseEntity.ok(ApiResponse.success(data));
        } else {
            return ResponseEntity.ok(ApiResponse.success("尚无凭证数据", null));
        }
    }

    @PostMapping("/projects/{projectId}/tasks/{taskId}/voucher")
    public ResponseEntity<ApiResponse<FinancialVoucher>> saveOrSubmitVoucher(
            @PathVariable Integer projectId,
            @PathVariable Integer taskId,
            @RequestParam Integer studentId,
            @Valid @RequestBody VoucherSubmitRequest request) {
        FinancialVoucher voucher = practicalTrainingService.saveOrSubmitVoucher(
                projectId,
                taskId,
                studentId,
                request.getSummary(),
                request.getEntries()
        );
        return ResponseEntity.ok(ApiResponse.success("账务凭证提交成功", voucher));
    }

    @PostMapping("/vouchers/{voucherId}/cashier-confirm")
    public ResponseEntity<ApiResponse<FinancialVoucher>> cashierConfirm(
            @PathVariable Integer voucherId,
            @RequestParam Integer studentId) {
        FinancialVoucher voucher = practicalTrainingService.cashierConfirm(voucherId, studentId);
        return ResponseEntity.ok(ApiResponse.success("资金结算确认成功", voucher));
    }

    @PostMapping("/vouchers/{voucherId}/manager-approve")
    public ResponseEntity<ApiResponse<FinancialVoucher>> managerApprove(
            @PathVariable Integer voucherId,
            @RequestParam Integer studentId) {
        FinancialVoucher voucher = practicalTrainingService.managerApprove(voucherId, studentId);
        return ResponseEntity.ok(ApiResponse.success("审核记账完成", voucher));
    }

    @PostMapping("/vouchers/{voucherId}/manager-reject")
    public ResponseEntity<ApiResponse<FinancialVoucher>> managerReject(
            @PathVariable Integer voucherId,
            @RequestParam Integer studentId,
            @RequestBody Map<String, String> body) {
        String note = body.getOrDefault("note", "主管审核驳回");
        FinancialVoucher voucher = practicalTrainingService.managerReject(voucherId, studentId, note);
        return ResponseEntity.ok(ApiResponse.success("凭证已退回修改", voucher));
    }

    @PostMapping("/vouchers/{voucherId}/teacher-score")
    public ResponseEntity<ApiResponse<FinancialVoucher>> teacherScore(
            @PathVariable Integer voucherId,
            @Valid @RequestBody TeacherScoreRequest request) {
        FinancialVoucher voucher = practicalTrainingService.teacherScore(
                voucherId,
                request.getScore(),
                request.getFeedbackNote()
        );
        return ResponseEntity.ok(ApiResponse.success("评定成功", voucher));
    }

    @GetMapping("/projects/{projectId}/reports/balance-sheet")
    public ResponseEntity<ApiResponse<FinancialReportDTO>> getBalanceSheet(@PathVariable Integer projectId) {
        FinancialReportDTO report = practicalTrainingService.generateBalanceSheet(projectId);
        return ResponseEntity.ok(ApiResponse.success(report));
    }

    @GetMapping("/projects/{projectId}/reports/income-statement")
    public ResponseEntity<ApiResponse<FinancialReportDTO>> getIncomeStatement(@PathVariable Integer projectId) {
        FinancialReportDTO report = practicalTrainingService.generateIncomeStatement(projectId);
        return ResponseEntity.ok(ApiResponse.success(report));
    }

    @GetMapping("/students/{studentId}/recommendations")
    public ResponseEntity<ApiResponse<List<LearningRecommendation>>> getRecommendations(@PathVariable Integer studentId) {
        List<LearningRecommendation> recommendations = practicalTrainingService.getRecommendations(studentId);
        return ResponseEntity.ok(ApiResponse.success(recommendations));
    }

    @GetMapping("/projects/{projectId}/messages")
    public ResponseEntity<ApiResponse<List<CollaborationMessage>>> getMessages(@PathVariable Integer projectId) {
        List<CollaborationMessage> messages = practicalTrainingService.getMessages(projectId);
        return ResponseEntity.ok(ApiResponse.success(messages));
    }

    @PostMapping("/projects/{projectId}/messages")
    public ResponseEntity<ApiResponse<CollaborationMessage>> sendMessage(
            @PathVariable Integer projectId,
            @RequestParam Integer senderId,
            @RequestBody Map<String, String> body) {
        String content = body.get("content");
        if (content == null || content.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.fail("消息内容不能为空"));
        }
        CollaborationMessage msg = practicalTrainingService.sendMessage(projectId, senderId, content);
        return ResponseEntity.ok(ApiResponse.success("发送成功", msg));
    }

    @GetMapping("/projects/{projectId}/logs")
    public ResponseEntity<ApiResponse<List<CollaborationLog>>> getLogs(@PathVariable Integer projectId) {
        List<CollaborationLog> logs = practicalTrainingService.getLogs(projectId);
        return ResponseEntity.ok(ApiResponse.success(logs));
    }
}
