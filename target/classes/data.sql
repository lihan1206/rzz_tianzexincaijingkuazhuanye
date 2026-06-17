-- 初始化账号数据 (教师与学生角色)
INSERT INTO user_account (id, username, password, user_role, real_name, create_time) VALUES
(1, 'teacher', '123456', 'TEACHER', '张华东', '2026-06-01 09:00:00'),
(2, 'student_kj', '123456', 'STUDENT', '李秋月', '2026-06-01 09:10:00'),
(3, 'student_cn', '123456', 'STUDENT', '赵大海', '2026-06-01 09:15:00'),
(4, 'student_zg', '123456', 'STUDENT', '孙立言', '2026-06-01 09:20:00'),
(5, 'student4', '123456', 'STUDENT', '周博文', '2026-06-01 09:30:00');

-- 建立预设实训项目
INSERT INTO finance_project (id, project_name, project_desc, project_status, creator_id, create_time) VALUES
(1, '天择商贸有限公司财务流程演练', '专为财经类跨专业协同设计的综合实操项目，涵盖吸收投资、存货采购与商品销售等多岗位协作。', 'RUNNING', 1, '2026-06-02 08:30:00');

-- 分配学生角色
INSERT INTO project_member (id, project_id, student_id, member_role, join_time) VALUES
(1, 1, 2, 'ACCOUNTANT', '2026-06-02 09:00:00'),
(2, 1, 3, 'CASHIER', '2026-06-02 09:05:00'),
(3, 1, 4, 'MANAGER', '2026-06-02 09:10:00');

-- 设定实训项目的各步骤具体任务
INSERT INTO business_task (id, project_id, task_title, task_desc, target_role, task_status, reference_answer, sort_order) VALUES
(1, 1, '实收资本注入及资金到账核算', '天择创投向企业注入货币资金资本金500,000.00元，款项已存入商业银行账户，取得银行进账单。请会计录入凭证，出纳办理收款确认，主管予以审核。', 'ACCOUNTANT', 'DOING', '[{"code":"1002","dir":"DEBIT","amt":500000.00},{"code":"4001","dir":"CREDIT","amt":500000.00}]', 1),
(2, 1, '采购原材料并开具银行支票', '采购部购入一批用于生产的原材料，价款共计120,000.00元，已验收入库。会计依据入库单与转账支票存根进行记账，出纳办理支票划拨确认，财务主管终审。', 'ACCOUNTANT', 'WAITING', '[{"code":"1403","dir":"DEBIT","amt":120000.00},{"code":"1002","dir":"CREDIT","amt":120000.00}]', 2),
(3, 1, '销售商品取得主营业务收入', '企业向天择百货发出货物并开具结算发票，价税合计150,000.00元，收到银行收款回单。请会计进行收入凭证编制，出纳核对款项到账，主管审核入账。', 'ACCOUNTANT', 'WAITING', '[{"code":"1002","dir":"DEBIT","amt":150000.00},{"code":"6001","dir":"CREDIT","amt":150000.00}]', 3);

-- 初始化智能推荐路径数据
INSERT INTO learning_recommendation (id, student_id, module_name, reason_desc, priority_level) VALUES
(1, 2, '所有者权益核算专项实训', '根据系统分析，该学生在往期实训中涉及实收资本等权益类科目编制时借贷匹配错误率高，推荐此专项训练。', 1),
(2, 2, '存货采购与流转成本计算', '检测到日常账务处理中有关原材料和应付账款的核算时限较长，推荐通过该模块提高处理效率。', 2);

-- 初始化协同讨论区数据
INSERT INTO collaboration_message (id, project_id, sender_id, sender_name, sender_role, message_content, send_time) VALUES
(1, 1, 1, '张华东', 'TEACHER', '同学们好，本实训项目已经启动，请按照各自的分工协同开展账务处理！', '2026-06-02 08:35:00'),
(2, 1, 2, '李秋月', 'ACCOUNTANT', '老师收到！我正在处理第一笔实缴资本的凭证。', '2026-06-02 09:02:00'),
(3, 1, 3, '赵大海', 'CASHIER', '收到，会计提交后我会核对银行存款收款并盖章。', '2026-06-02 09:06:00');

-- 初始化协同审计日志数据
INSERT INTO collaboration_log (id, project_id, operator_name, operator_role, action_desc, log_time) VALUES
(1, 1, '张华东', 'TEACHER', '创建了实训班级项目《天择商贸有限公司财务流程演练》', '2026-06-02 08:30:00'),
(2, 1, '张华东', 'TEACHER', '启动了该班级实训，协同通道解锁', '2026-06-02 08:35:00'),
(3, 1, '李秋月', 'ACCOUNTANT', '加入了该班级并指派为：独立会计岗位', '2026-06-02 09:00:00'),
(4, 1, '赵大海', 'CASHIER', '加入了该班级并指派为：出纳结算岗位', '2026-06-02 09:05:00'),
(5, 1, '孙立言', 'MANAGER', '加入了该班级并指派为：财务主管岗位', '2026-06-02 09:10:00');
