package com.tianze.finance.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tianze.finance.dto.FinancialReportDTO;
import com.tianze.finance.dto.VoucherEntryDTO;
import com.tianze.finance.entity.*;
import com.tianze.finance.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PracticalTrainingService {

    private final FinanceProjectRepository financeProjectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final BusinessTaskRepository businessTaskRepository;
    private final FinancialVoucherRepository financialVoucherRepository;
    private final VoucherEntryRepository voucherEntryRepository;
    private final LearningRecommendationRepository learningRecommendationRepository;
    private final UserAccountRepository userAccountRepository;
    private final CollaborationMessageRepository collaborationMessageRepository;
    private final CollaborationLogRepository collaborationLogRepository;
    private final ObjectMapper objectMapper;

    @Autowired
    public PracticalTrainingService(
            FinanceProjectRepository financeProjectRepository,
            ProjectMemberRepository projectMemberRepository,
            BusinessTaskRepository businessTaskRepository,
            FinancialVoucherRepository financialVoucherRepository,
            VoucherEntryRepository voucherEntryRepository,
            LearningRecommendationRepository learningRecommendationRepository,
            UserAccountRepository userAccountRepository,
            CollaborationMessageRepository collaborationMessageRepository,
            CollaborationLogRepository collaborationLogRepository,
            ObjectMapper objectMapper) {
        this.financeProjectRepository = financeProjectRepository;
        this.projectMemberRepository = projectMemberRepository;
        this.businessTaskRepository = businessTaskRepository;
        this.financialVoucherRepository = financialVoucherRepository;
        this.voucherEntryRepository = voucherEntryRepository;
        this.learningRecommendationRepository = learningRecommendationRepository;
        this.userAccountRepository = userAccountRepository;
        this.collaborationMessageRepository = collaborationMessageRepository;
        this.collaborationLogRepository = collaborationLogRepository;
        this.objectMapper = objectMapper;
    }

    public List<FinanceProject> getProjectsForTeacher(Integer teacherId) {
        return financeProjectRepository.findByCreatorId(teacherId);
    }

    public List<FinanceProject> getProjectsForStudent(Integer studentId) {
        List<ProjectMember> memberships = projectMemberRepository.findByStudentId(studentId);
        List<FinanceProject> projects = new ArrayList<>();
        for (ProjectMember member : memberships) {
            financeProjectRepository.findById(member.getProjectId()).ifPresent(projects::add);
        }
        return projects;
    }

    public Optional<FinanceProject> getProjectById(Integer projectId) {
        return financeProjectRepository.findById(projectId);
    }

    @Transactional
    public FinanceProject createProject(String name, String desc, Integer teacherId) {
        FinanceProject project = new FinanceProject();
        project.setProjectName(name);
        project.setProjectDesc(desc);
        project.setProjectStatus("NOT_STARTED");
        project.setCreatorId(teacherId);
        project.setCreateTime(LocalDateTime.now());
        FinanceProject saved = financeProjectRepository.save(project);

        initTasksForProject(saved.getId());

        userAccountRepository.findById(teacherId).ifPresent(t -> {
            addLog(saved.getId(), t.getRealName(), "教师", "创建了实训班级项目《" + name + "》");
        });

        return saved;
    }

    private void initTasksForProject(Integer projectId) {
        BusinessTask task1 = new BusinessTask();
        task1.setProjectId(projectId);
        task1.setTaskTitle("实收资本注入及资金到账核算");
        task1.setTaskDesc("天择创投向企业注入货币资金资本金500,000.00元，款项已存入商业银行账户，取得银行进账单。请会计录入凭证，出纳办理收款确认，主管予以审核。");
        task1.setTargetRole("ACCOUNTANT");
        task1.setTaskStatus("DOING");
        task1.setReferenceAnswer("[{\"code\":\"1002\",\"dir\":\"DEBIT\",\"amt\":500000.00},{\"code\":\"4001\",\"dir\":\"CREDIT\",\"amt\":500000.00}]");
        task1.setSortOrder(1);
        businessTaskRepository.save(task1);

        BusinessTask task2 = new BusinessTask();
        task2.setProjectId(projectId);
        task2.setTaskTitle("采购原材料并开具银行支票");
        task2.setTaskDesc("采购部购入一批用于生产的原材料，价款共计120,000.00元，已验收入库。会计依据入库单与转账支票存根进行记账，出纳办理支票划拨确认，财务主管终审。");
        task2.setTargetRole("ACCOUNTANT");
        task2.setTaskStatus("WAITING");
        task2.setReferenceAnswer("[{\"code\":\"1403\",\"dir\":\"DEBIT\",\"amt\":120000.00},{\"code\":\"1002\",\"dir\":\"CREDIT\",\"amt\":120000.00}]");
        task2.setSortOrder(2);
        businessTaskRepository.save(task2);

        BusinessTask task3 = new BusinessTask();
        task3.setProjectId(projectId);
        task3.setTaskTitle("销售商品取得主营业务收入");
        task3.setTaskDesc("企业向天择百货发出货物并开具结算发票，价税合计150,000.00元，收到银行收款回单。请会计进行收入凭证编制，出纳核对款项到账，主管审核入账。");
        task3.setTargetRole("ACCOUNTANT");
        task3.setTaskStatus("WAITING");
        task3.setReferenceAnswer("[{\"code\":\"1002\",\"dir\":\"DEBIT\",\"amt\":150000.00},{\"code\":\"6001\",\"dir\":\"CREDIT\",\"amt\":150000.00}]");
        task3.setSortOrder(3);
        businessTaskRepository.save(task3);
    }

    @Transactional
    public FinanceProject startProject(Integer projectId) {
        FinanceProject project = financeProjectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("项目不存在"));
        project.setProjectStatus("RUNNING");
        FinanceProject saved = financeProjectRepository.save(project);

        userAccountRepository.findById(project.getCreatorId()).ifPresent(t -> {
            addLog(projectId, t.getRealName(), "教师", "启动了该班级实训，三岗协同账务通道解锁");
        });

        return saved;
    }

    @Transactional
    public FinanceProject completeProject(Integer projectId) {
        FinanceProject project = financeProjectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("项目不存在"));
        project.setProjectStatus("COMPLETED");
        FinanceProject saved = financeProjectRepository.save(project);

        userAccountRepository.findById(project.getCreatorId()).ifPresent(t -> {
            addLog(projectId, t.getRealName(), "教师", "对项目进行了结课归档");
        });

        return saved;
    }

    public List<ProjectMember> getProjectMembers(Integer projectId) {
        return projectMemberRepository.findByProjectId(projectId);
    }

    @Transactional
    public ProjectMember assignMemberRole(Integer projectId, Integer studentId, String role) {
        Optional<ProjectMember> existing = projectMemberRepository.findByProjectIdAndStudentId(projectId, studentId);
        ProjectMember member;
        if (existing.isPresent()) {
            member = existing.get();
            member.setMemberRole(role);
        } else {
            member = new ProjectMember();
            member.setProjectId(projectId);
            member.setStudentId(studentId);
            member.setMemberRole(role);
            member.setJoinTime(LocalDateTime.now());
        }
        ProjectMember saved = projectMemberRepository.save(member);

        userAccountRepository.findById(studentId).ifPresent(s -> {
            FinanceProject project = financeProjectRepository.findById(projectId).orElse(null);
            if (project != null) {
                userAccountRepository.findById(project.getCreatorId()).ifPresent(t -> {
                    String roleDesc = "学生";
                    if ("ACCOUNTANT".equals(role)) roleDesc = "独立会计岗位";
                    else if ("CASHIER".equals(role)) roleDesc = "出纳结算岗位";
                    else if ("MANAGER".equals(role)) roleDesc = "财务主管岗位";

                    addLog(projectId, t.getRealName(), "教师", "将学生【" + s.getRealName() + "】指派为：" + roleDesc);
                });
            }
        });

        return saved;
    }

    public Optional<ProjectMember> getMembership(Integer projectId, Integer studentId) {
        return projectMemberRepository.findByProjectIdAndStudentId(projectId, studentId);
    }

    public List<BusinessTask> getTasks(Integer projectId) {
        return businessTaskRepository.findByProjectIdOrderBySortOrderAsc(projectId);
    }

    public Optional<FinancialVoucher> getVoucherByTask(Integer taskId) {
        return financialVoucherRepository.findByTaskId(taskId);
    }

    public List<VoucherEntry> getVoucherEntries(Integer voucherId) {
        return voucherEntryRepository.findByVoucherId(voucherId);
    }

    @Transactional
    public FinancialVoucher saveOrSubmitVoucher(Integer projectId, Integer taskId, Integer studentId, String summary, List<VoucherEntryDTO> entryDTOs) {
        BigDecimal totalDebit = BigDecimal.ZERO;
        BigDecimal totalCredit = BigDecimal.ZERO;
        for (VoucherEntryDTO dto : entryDTOs) {
            if ("DEBIT".equalsIgnoreCase(dto.getDirection())) {
                totalDebit = totalDebit.add(dto.getAmount());
            } else if ("CREDIT".equalsIgnoreCase(dto.getDirection())) {
                totalCredit = totalCredit.add(dto.getAmount());
            }
        }
        if (totalDebit.compareTo(totalCredit) != 0 || totalDebit.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("借贷不平衡或金额无效");
        }

        FinancialVoucher voucher = financialVoucherRepository.findByTaskId(taskId)
                .orElse(new FinancialVoucher());

        voucher.setProjectId(projectId);
        voucher.setTaskId(taskId);
        if (voucher.getVoucherNo() == null) {
            long count = financialVoucherRepository.findByProjectId(projectId).size() + 1;
            voucher.setVoucherNo(String.format("记-%03d", count));
        }
        voucher.setSummary(summary);
        voucher.setCreatorId(studentId);
        voucher.setVoucherStatus("PENDING_CASHIER");
        voucher.setCreateTime(LocalDateTime.now());

        FinancialVoucher savedVoucher = financialVoucherRepository.save(voucher);

        List<VoucherEntry> oldEntries = voucherEntryRepository.findByVoucherId(savedVoucher.getId());
        voucherEntryRepository.deleteAll(oldEntries);

        for (VoucherEntryDTO dto : entryDTOs) {
            VoucherEntry entry = new VoucherEntry();
            entry.setVoucherId(savedVoucher.getId());
            entry.setAccountCode(dto.getAccountCode());
            entry.setAccountName(dto.getAccountName());
            entry.setDirection(dto.getDirection().toUpperCase());
            entry.setAmount(dto.getAmount());
            voucherEntryRepository.save(entry);
        }

        BusinessTask task = businessTaskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("任务不存在"));
        task.setTaskStatus("DOING");
        businessTaskRepository.save(task);

        addLogByUserId(projectId, studentId, "填制并提交了凭证：" + savedVoucher.getVoucherNo() + " (任务：" + task.getTaskTitle() + ")");

        return savedVoucher;
    }

    @Transactional
    public FinancialVoucher cashierConfirm(Integer voucherId, Integer studentId) {
        FinancialVoucher voucher = financialVoucherRepository.findById(voucherId)
                .orElseThrow(() -> new IllegalArgumentException("凭证不存在"));
        if (!"PENDING_CASHIER".equals(voucher.getVoucherStatus())) {
            throw new IllegalStateException("凭证状态不支持出纳确认");
        }
        voucher.setCashierId(studentId);
        voucher.setVoucherStatus("PENDING_MANAGER");
        FinancialVoucher saved = financialVoucherRepository.save(voucher);

        addLogByUserId(voucher.getProjectId(), studentId, "办理并确认了凭证收付款资金流转 (凭证号：" + voucher.getVoucherNo() + ")");

        return saved;
    }

    @Transactional
    public FinancialVoucher managerApprove(Integer voucherId, Integer studentId) {
        FinancialVoucher voucher = financialVoucherRepository.findById(voucherId)
                .orElseThrow(() -> new IllegalArgumentException("凭证不存在"));
        if (!"PENDING_MANAGER".equals(voucher.getVoucherStatus())) {
            throw new IllegalStateException("凭证状态不支持主管审核");
        }
        voucher.setManagerId(studentId);
        voucher.setVoucherStatus("POSTED");

        BigDecimal score = evaluateVoucher(voucher);
        voucher.setScore(score);

        FinancialVoucher saved = financialVoucherRepository.save(voucher);

        BusinessTask task = businessTaskRepository.findById(voucher.getTaskId())
                .orElseThrow(() -> new IllegalArgumentException("任务不存在"));
        task.setTaskStatus("FINISHED");
        businessTaskRepository.save(task);

        triggerLearningRecommendation(voucher.getCreatorId(), score, task.getId());

        List<BusinessTask> allTasks = businessTaskRepository.findByProjectIdOrderBySortOrderAsc(voucher.getProjectId());
        for (BusinessTask t : allTasks) {
            if ("WAITING".equals(t.getTaskStatus())) {
                t.setTaskStatus("DOING");
                businessTaskRepository.save(t);
                break;
            }
        }

        addLogByUserId(voucher.getProjectId(), studentId, "对凭证进行了最终合规审核，已记账入库，系统评分为：" + score + " (凭证号：" + voucher.getVoucherNo() + ")");

        return saved;
    }

    @Transactional
    public FinancialVoucher managerReject(Integer voucherId, Integer studentId, String note) {
        FinancialVoucher voucher = financialVoucherRepository.findById(voucherId)
                .orElseThrow(() -> new IllegalArgumentException("凭证不存在"));
        if (!"PENDING_MANAGER".equals(voucher.getVoucherStatus())) {
            throw new IllegalStateException("凭证状态不支持驳回");
        }
        voucher.setManagerId(studentId);
        voucher.setVoucherStatus("REJECTED");
        voucher.setFeedbackNote(note);
        FinancialVoucher saved = financialVoucherRepository.save(voucher);

        addLogByUserId(voucher.getProjectId(), studentId, "驳回退回了凭证，整改批注：" + note + " (凭证号：" + voucher.getVoucherNo() + ")");

        return saved;
    }

    @Transactional
    public FinancialVoucher teacherScore(Integer voucherId, BigDecimal score, String note) {
        FinancialVoucher voucher = financialVoucherRepository.findById(voucherId)
                .orElseThrow(() -> new IllegalArgumentException("凭证不存在"));
        voucher.setScore(score);
        voucher.setFeedbackNote(note);
        return financialVoucherRepository.save(voucher);
    }

    public List<LearningRecommendation> getRecommendations(Integer studentId) {
        return learningRecommendationRepository.findByStudentIdOrderByPriorityLevelAsc(studentId);
    }

    private BigDecimal evaluateVoucher(FinancialVoucher voucher) {
        BusinessTask task = businessTaskRepository.findById(voucher.getTaskId()).orElse(null);
        if (task == null || task.getReferenceAnswer() == null) {
            return BigDecimal.valueOf(100.0);
        }

        List<VoucherEntry> studentEntries = voucherEntryRepository.findByVoucherId(voucher.getId());
        double totalPoints = 0.0;

        try {
            List<Map<String, Object>> stdList = objectMapper.readValue(task.getReferenceAnswer(), new TypeReference<List<Map<String, Object>>>() {});

            double pointsPerEntry = 90.0 / stdList.size();

            for (Map<String, Object> std : stdList) {
                String stdCode = (String) std.get("code");
                String stdDir = (String) std.get("dir");
                double stdAmt = ((Number) std.get("amt")).doubleValue();

                VoucherEntry match = null;
                for (VoucherEntry se : studentEntries) {
                    if (se.getAccountCode().equals(stdCode)) {
                        match = se;
                        break;
                    }
                }

                if (match != null) {
                    totalPoints += pointsPerEntry * 0.4;

                    if (match.getDirection().equalsIgnoreCase(stdDir)) {
                        totalPoints += pointsPerEntry * 0.3;
                    }

                    if (Math.abs(match.getAmount().doubleValue() - stdAmt) < 0.01) {
                        totalPoints += pointsPerEntry * 0.3;
                    }
                }
            }

            totalPoints += 10.0;
        } catch (Exception e) {
            totalPoints = 85.0;
        }

        return BigDecimal.valueOf(totalPoints).setScale(2, RoundingMode.HALF_UP);
    }

    private void triggerLearningRecommendation(Integer studentId, BigDecimal score, Integer taskId) {
        if (score.compareTo(BigDecimal.valueOf(80.0)) < 0) {
            String module;
            String reason;
            if (taskId == 1) {
                module = "所有者权益与企业资本核算专题";
                reason = "系统分析发现该生在此次关于实收资本和资金筹集的实训任务中对科目贷方发生额或账务流转细节掌握不牢，得分低于80分，推荐加强权益类科目核算。";
            } else if (taskId == 2) {
                module = "材料采购与存货日常账务处理专题";
                reason = "检测到该生在原材料验收入库与资金支出环节的科目方向或者金额对应上存在扣分点，推荐此项以提升分录编制准确率。";
            } else {
                module = "日常营业收入与应收账款专题";
                reason = "学生在涉及销售商品与确认收入的往来科目账务核算上未得满分，推荐此项学习以巩固往来资金流转知识。";
            }

            List<LearningRecommendation> existing = learningRecommendationRepository.findByStudentIdOrderByPriorityLevelAsc(studentId);
            boolean alreadyRecommended = existing.stream().anyMatch(r -> r.getModuleName().equals(module));

            if (!alreadyRecommended) {
                LearningRecommendation rec = new LearningRecommendation();
                rec.setStudentId(studentId);
                rec.setModuleName(module);
                rec.setReasonDesc(reason);
                rec.setPriorityLevel(existing.size() + 1);
                learningRecommendationRepository.save(rec);
            }
        }
    }

    public FinancialReportDTO generateBalanceSheet(Integer projectId) {
        FinanceProject project = financeProjectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("项目不存在"));
        List<FinancialVoucher> vouchers = financialVoucherRepository.findByProjectId(projectId);

        Map<String, BigDecimal> balances = new HashMap<>();
        String[] codes = {"1001", "1002", "1122", "1403", "2001", "2202", "4001", "6001", "6401"};
        for (String c : codes) {
            balances.put(c, BigDecimal.ZERO);
        }

        for (FinancialVoucher v : vouchers) {
            if ("POSTED".equals(v.getVoucherStatus())) {
                List<VoucherEntry> entries = voucherEntryRepository.findByVoucherId(v.getId());
                for (VoucherEntry e : entries) {
                    BigDecimal current = balances.getOrDefault(e.getAccountCode(), BigDecimal.ZERO);
                    if ("DEBIT".equals(e.getDirection())) {
                        balances.put(e.getAccountCode(), current.add(e.getAmount()));
                    } else {
                        balances.put(e.getAccountCode(), current.subtract(e.getAmount()));
                    }
                }
            }
        }

        BigDecimal cashAndBank = balances.get("1001").add(balances.get("1002")).abs();
        BigDecimal accountsReceivable = balances.get("1122").abs();
        BigDecimal materials = balances.get("1403").abs();
        BigDecimal totalAssets = cashAndBank.add(accountsReceivable).add(materials);

        BigDecimal shortTermBorrowings = balances.get("2001").abs();
        BigDecimal accountsPayable = balances.get("2202").abs();
        BigDecimal paidInCapital = balances.get("4001").abs();

        BigDecimal revenue = balances.get("6001").abs();
        BigDecimal cost = balances.get("6401").abs();
        BigDecimal profit = revenue.subtract(cost);

        BigDecimal undistributedProfit = profit;
        BigDecimal totalLiabilitiesAndEquity = shortTermBorrowings.add(accountsPayable).add(paidInCapital).add(undistributedProfit);

        List<Map<String, Object>> rows = new ArrayList<>();

        Map<String, Object> r1 = new HashMap<>();
        r1.put("assetName", "货币资金");
        r1.put("assetAmount", cashAndBank);
        r1.put("equityName", "短期借款");
        r1.put("equityAmount", shortTermBorrowings);
        rows.add(r1);

        Map<String, Object> r2 = new HashMap<>();
        r2.put("assetName", "应收账款");
        r2.put("assetAmount", accountsReceivable);
        r2.put("equityName", "应付账款");
        r2.put("equityAmount", accountsPayable);
        rows.add(r2);

        Map<String, Object> r3 = new HashMap<>();
        r3.put("assetName", "原材料");
        r3.put("assetAmount", materials);
        r3.put("equityName", "实收资本");
        r3.put("equityAmount", paidInCapital);
        rows.add(r3);

        Map<String, Object> r4 = new HashMap<>();
        r4.put("assetName", "");
        r4.put("assetAmount", null);
        r4.put("equityName", "未分配利润");
        r4.put("equityAmount", undistributedProfit);
        rows.add(r4);

        Map<String, Object> r5 = new HashMap<>();
        r5.put("assetName", "资产总计");
        r5.put("assetAmount", totalAssets);
        r5.put("equityName", "负债与所有者权益总计");
        r5.put("equityAmount", totalLiabilitiesAndEquity);
        rows.add(r5);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        String formattedDate = LocalDateTime.now().format(formatter);

        return new FinancialReportDTO(project.getProjectName(), "BALANCE_SHEET", formattedDate, rows);
    }

    public FinancialReportDTO generateIncomeStatement(Integer projectId) {
        FinanceProject project = financeProjectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("项目不存在"));
        List<FinancialVoucher> vouchers = financialVoucherRepository.findByProjectId(projectId);

        BigDecimal revenue = BigDecimal.ZERO;
        BigDecimal cost = BigDecimal.ZERO;

        for (FinancialVoucher v : vouchers) {
            if ("POSTED".equals(v.getVoucherStatus())) {
                List<VoucherEntry> entries = voucherEntryRepository.findByVoucherId(v.getId());
                for (VoucherEntry e : entries) {
                    if ("6001".equals(e.getAccountCode())) {
                        revenue = revenue.add(e.getAmount());
                    } else if ("6401".equals(e.getAccountCode())) {
                        cost = cost.add(e.getAmount());
                    }
                }
            }
        }

        BigDecimal operatingProfit = revenue.subtract(cost);
        BigDecimal netProfit = operatingProfit;

        List<Map<String, Object>> rows = new ArrayList<>();

        Map<String, Object> r1 = new HashMap<>();
        r1.put("itemName", "一、营业收入");
        r1.put("itemAmount", revenue);
        rows.add(r1);

        Map<String, Object> r2 = new HashMap<>();
        r2.put("itemName", "  减：营业成本");
        r2.put("itemAmount", cost);
        rows.add(r2);

        Map<String, Object> r3 = new HashMap<>();
        r3.put("itemName", "二、营业利润");
        r3.put("itemAmount", operatingProfit);
        rows.add(r3);

        Map<String, Object> r4 = new HashMap<>();
        r4.put("itemName", "三、利润总额");
        r4.put("itemAmount", operatingProfit);
        rows.add(r4);

        Map<String, Object> r5 = new HashMap<>();
        r5.put("itemName", "四、净利润");
        r5.put("itemAmount", netProfit);
        rows.add(r5);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        String formattedDate = LocalDateTime.now().format(formatter);

        return new FinancialReportDTO(project.getProjectName(), "INCOME_STATEMENT", formattedDate, rows);
    }

    @Transactional
    public CollaborationLog addLog(Integer projectId, String operatorName, String operatorRole, String actionDesc) {
        CollaborationLog log = new CollaborationLog();
        log.setProjectId(projectId);
        log.setOperatorName(operatorName);
        log.setOperatorRole(operatorRole);
        log.setActionDesc(actionDesc);
        log.setLogTime(LocalDateTime.now());
        return collaborationLogRepository.save(log);
    }

    @Transactional
    public void addLogByUserId(Integer projectId, Integer userId, String actionDesc) {
        userAccountRepository.findById(userId).ifPresent(user -> {
            String roleName = "未知角色";
            if ("TEACHER".equals(user.getUserRole())) {
                roleName = "教师";
            } else {
                roleName = projectMemberRepository.findByProjectIdAndStudentId(projectId, userId)
                    .map(m -> {
                        if ("ACCOUNTANT".equals(m.getMemberRole())) return "会计";
                        if ("CASHIER".equals(m.getMemberRole())) return "出纳";
                        if ("MANAGER".equals(m.getMemberRole())) return "主管";
                        return "学生";
                    }).orElse("学生");
            }
            addLog(projectId, user.getRealName(), roleName, actionDesc);
        });
    }

    public List<CollaborationMessage> getMessages(Integer projectId) {
        return collaborationMessageRepository.findByProjectIdOrderBySendTimeAsc(projectId);
    }

    @Transactional
    public CollaborationMessage sendMessage(Integer projectId, Integer senderId, String content) {
        UserAccount sender = userAccountRepository.findById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("发送者不存在"));

        String roleName = "未知角色";
        if ("TEACHER".equals(sender.getUserRole())) {
            roleName = "教师";
        } else {
            roleName = projectMemberRepository.findByProjectIdAndStudentId(projectId, senderId)
                .map(m -> {
                    if ("ACCOUNTANT".equals(m.getMemberRole())) return "会计";
                    if ("CASHIER".equals(m.getMemberRole())) return "出纳";
                    if ("MANAGER".equals(m.getMemberRole())) return "主管";
                    return "学生";
                }).orElse("学生");
        }

        CollaborationMessage msg = new CollaborationMessage();
        msg.setProjectId(projectId);
        msg.setSenderId(senderId);
        msg.setSenderName(sender.getRealName());
        msg.setSenderRole(roleName);
        msg.setMessageContent(content);
        msg.setSendTime(LocalDateTime.now());
        return collaborationMessageRepository.save(msg);
    }

    public List<CollaborationLog> getLogs(Integer projectId) {
        return collaborationLogRepository.findByProjectIdOrderByLogTimeAsc(projectId);
    }

    @Transactional
    public BusinessTask createTask(Integer projectId, String title, String desc, String role, String answerJson, Integer sortOrder) {
        BusinessTask task = new BusinessTask();
        task.setProjectId(projectId);
        task.setTaskTitle(title);
        task.setTaskDesc(desc);
        task.setTargetRole(role);
        
        List<BusinessTask> existingTasks = businessTaskRepository.findByProjectIdOrderBySortOrderAsc(projectId);
        if (existingTasks.isEmpty()) {
            task.setTaskStatus("DOING");
        } else {
            task.setTaskStatus("WAITING");
        }
        task.setReferenceAnswer(answerJson);
        task.setSortOrder(sortOrder != null ? sortOrder : existingTasks.size() + 1);

        BusinessTask saved = businessTaskRepository.save(task);

        FinanceProject project = financeProjectRepository.findById(projectId).orElse(null);
        if (project != null) {
            userAccountRepository.findById(project.getCreatorId()).ifPresent(teacher -> {
                addLog(projectId, teacher.getRealName(), "教师", "发布了新实训任务：《" + title + "》");
            });
        }
        return saved;
    }

    @Transactional
    public void deleteTask(Integer taskId) {
        businessTaskRepository.findById(taskId).ifPresent(task -> {
            Integer projectId = task.getProjectId();
            businessTaskRepository.delete(task);

            FinanceProject project = financeProjectRepository.findById(projectId).orElse(null);
            if (project != null) {
                userAccountRepository.findById(project.getCreatorId()).ifPresent(teacher -> {
                    addLog(projectId, teacher.getRealName(), "教师", "删除了实训任务：《" + task.getTaskTitle() + "》");
                });
            }
        });
    }
}
