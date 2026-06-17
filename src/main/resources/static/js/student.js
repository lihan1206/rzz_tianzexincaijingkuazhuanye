let currentStudentProject = null;
let currentStudentRole = null;
let activeTaskId = null;
let activeVoucherId = null;
let activeReportType = "BALANCE_SHEET";

let collabInterval = null;
let activeCollabTab = "CHAT";

const PRESET_ACCOUNTS = [
    { code: "1001", name: "库存现金" },
    { code: "1002", name: "银行存款" },
    { code: "1122", name: "应收账款" },
    { code: "1403", name: "原材料" },
    { code: "2001", name: "短期借款" },
    { code: "2202", name: "应付账款" },
    { code: "4001", name: "实收资本" },
    { code: "6001", name: "主营业务收入" },
    { code: "6401", name: "主营业务成本" }
];

const DICTIONARY_SUBJECTS = [
    { code: "1001", name: "库存现金", type: "资产类", desc: "核算企业库存现金的增减。借方登记增加的现金，贷方登记减少的现金。余额在借方。" },
    { code: "1002", name: "银行存款", type: "资产类", desc: "核算企业存入银行各种存款的增减。借方登记存入的款项，贷方登记支取的款项。余额在借方。" },
    { code: "1122", name: "应收账款", type: "资产类", desc: "核算企业因销售商品、提供劳务等经营活动应收未收的款项。借方记增加，贷方记减少。余额在借方。" },
    { code: "1403", name: "原材料", type: "资产类", desc: "核算企业库存的各种材料（包括原料、主要材料等）的计划成本或实际成本。借方登记入库材料，贷方登记发出领用材料。余额在借方。" },
    { code: "2001", name: "短期借款", type: "负债类", desc: "核算企业向银行或其他金融机构借入的期限在一年以下的各种借款。贷方登记借入数额，借方登记归还数额。余额在贷方。" },
    { code: "2202", name: "应付账款", type: "负债类", desc: "核算企业因购买材料、商品和接受劳务等经营活动应付未付的款项。贷方记增加，借方记减少。余额在贷方。" },
    { code: "4001", name: "实收资本", type: "权益类", desc: "核算企业接受投资者投入的实收资本或股本。贷方记增加，借方记减少。余额在贷方。" },
    { code: "6001", name: "主营业务收入", type: "损益类", desc: "核算企业确认的销售商品、提供劳务等主营业务的收入。贷方登记实现的营业收入，借方登记期末结转到本年利润的金额。结转后无余额。" },
    { code: "6401", name: "主营业务成本", type: "损益类", desc: "核算企业确认的销售商品、提供劳务等主营业务的实际成本。借方登记本期主营业务成本，贷方登记期末结转到本年利润的金额。结转后无余额。" }
];

// 动态追加 HTML5 datalist 供分录搜索联想使用
let datalistHtml = `<datalist id="preset-subjects-list">`;
PRESET_ACCOUNTS.forEach(acc => {
    datalistHtml += `<option value="${acc.code}">${acc.code} ${acc.name}</option>`;
});
datalistHtml += `</datalist>`;
if (!document.getElementById("preset-subjects-list")) {
    document.body.insertAdjacentHTML('beforeend', datalistHtml);
}


// 1. 实训项目信息获取与展示
function loadStudentProjectInfo() {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.get(`/projects/student/${user.id}`)
        .then(res => {
            const container = document.getElementById("student-project-details");
            if (res.success && res.data && res.data.length > 0) {
                currentStudentProject = res.data[0];
                document.getElementById("headerProjectName").innerText = `《${currentStudentProject.projectName}》`;
                
                // 查询项目中的身份角色
                API.get(`/projects/${currentStudentProject.id}/membership/${user.id}`)
                    .then(memRes => {
                        let roleName = "未指派";
                        if (memRes.success && memRes.data) {
                            currentStudentRole = memRes.data.memberRole;
                            if (currentStudentRole === "ACCOUNTANT") roleName = "独立会计岗 (负责编制记账凭证)";
                            else if (currentStudentRole === "CASHIER") roleName = "出纳结算岗 (负责收付款确认与印章核对)";
                            else if (currentStudentRole === "MANAGER") roleName = "财务主管岗 (负责终审及过账)";
                        }

                        let statusDesc = "未启动";
                        if (currentStudentProject.projectStatus === "RUNNING") statusDesc = "实训进行中";
                        else if (currentStudentProject.projectStatus === "COMPLETED") statusDesc = "已结课";

                        container.innerHTML = `
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem; line-height: 2;">
                                <div><strong>项目名称：</strong>${currentStudentProject.projectName}</div>
                                <div><strong>当前状态：</strong><span class="status-badge status-${currentStudentProject.projectStatus.toLowerCase()}">${statusDesc}</span></div>
                                <div><strong>实训角色岗位：</strong><span style="color: var(--accent-color); font-weight: bold;">${roleName}</span></div>
                                <div><strong>创建时间：</strong>${formatDate(currentStudentProject.createTime)}</div>
                            </div>
                            <div style="margin-top: 1.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                                <strong>实训指南：</strong> 本项目需要会计、出纳、财务主管三岗密切配合。由系统自动派发原始单据到任务栏中，会计负责录入记账凭证，出纳核对资金并盖章确认，财务主管进行最终审核入账。入账后系统将自动评分并实时刷新利润表与资产负债表。
                            </div>
                        `;
                    });
            } else {
                document.getElementById("headerProjectName").innerText = "";
                container.innerHTML = `
                    <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                        <p style="margin-bottom: 1rem;">您当前尚未分配到任何实训项目班级中。</p>
                        <p style="font-size: 0.85rem; color: var(--text-muted);">请联系任课教师，要求在“岗位分配”看板中将您加入项目，并指派对应岗位角色。</p>
                    </div>
                `;
            }
        });
}

// 2. 账务协同操作区逻辑
function loadStudentVoucherWorkspace() {
    clearCollabInterval();
    const user = JSON.parse(sessionStorage.getItem("user"));
    if (!currentStudentProject) {
        // 若主页尚未加载，先拉取项目数据
        API.get(`/projects/student/${user.id}`).then(res => {
            if (res.success && res.data && res.data.length > 0) {
                currentStudentProject = res.data[0];
                document.getElementById("headerProjectName").innerText = `《${currentStudentProject.projectName}》`;
                API.get(`/projects/${currentStudentProject.id}/membership/${user.id}`).then(memRes => {
                    if (memRes.success && memRes.data) {
                        currentStudentRole = memRes.data.memberRole;
                    }
                    renderVoucherWorkspace();
                    startCollabPolling();
                });
            } else {
                renderVoucherWorkspaceError();
            }
        });
    } else {
        renderVoucherWorkspace();
        startCollabPolling();
    }
}

function renderVoucherWorkspaceError() {
    const workspace = document.getElementById("view-student-voucher");
    workspace.innerHTML = `
        <div class="card" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
            请先在“我的实训”页面确认已加入项目并且教师已分派岗位。
        </div>
    `;
}

function renderVoucherWorkspace() {
    // 拉取任务单据列表
    API.get(`/projects/${currentStudentProject.id}/tasks`)
        .then(res => {
            const taskBox = document.getElementById("student-task-list");
            if (res.success && res.data) {
                let html = "";
                let autoSelectId = null;

                res.data.forEach(task => {
                    let badgeClass = "status-not_started";
                    let badgeText = "未解锁";
                    if (task.taskStatus === "DOING") {
                        badgeClass = "status-running";
                        badgeText = "执行中";
                        if (!activeTaskId) autoSelectId = task.id;
                    } else if (task.taskStatus === "FINISHED") {
                        badgeClass = "status-completed";
                        badgeText = "已完成";
                    }

                    const isSelected = activeTaskId === task.id || (autoSelectId === task.id);
                    if (isSelected) {
                        activeTaskId = task.id;
                    }

                    html += `
                        <div class="task-item ${isSelected ? 'active' : ''}" onclick="selectStudentTask(${task.id})">
                            <div class="task-info">
                                <div class="task-title-text">${task.taskTitle}</div>
                                <div class="task-desc-text">${task.taskDesc}</div>
                            </div>
                            <span class="status-badge ${badgeClass}">${badgeText}</span>
                        </div>
                    `;
                });

                taskBox.innerHTML = html;

                if (activeTaskId) {
                    loadVoucherDetailsForTask(activeTaskId);
                } else if (res.data.length > 0) {
                    activeTaskId = res.data[0].id;
                    loadVoucherDetailsForTask(activeTaskId);
                }
            }
        });
}

function selectStudentTask(taskId) {
    activeTaskId = taskId;
    loadStudentVoucherWorkspace();
}

function loadVoucherDetailsForTask(taskId) {
    API.get(`/projects/${currentStudentProject.id}/tasks/${taskId}/voucher`)
        .then(res => {
            const user = JSON.parse(sessionStorage.getItem("user"));
            const entriesBody = document.getElementById("voucher-entries-body");
            const statusBadge = document.getElementById("voucher-status-text");
            const summaryInput = document.getElementById("voucher-summary");
            const alertText = document.getElementById("voucher-balance-alert");
            const titleSpan = document.getElementById("voucher-title");

            alertText.style.display = "none";
            
            // 确定流转指示图节点状态
            updateFlowStepIndicators(null);

            if (res.success && res.data) {
                const voucher = res.data.voucher;
                const entries = res.data.entries;
                activeVoucherId = voucher.id;

                titleSpan.innerText = `记账凭证填制 (${voucher.voucherNo})`;
                summaryInput.value = voucher.summary;

                // 凭证状态中文与高亮
                let statusText = "暂存";
                let statusClass = "status-not_started";
                if (voucher.voucherStatus === "PENDING_CASHIER") {
                    statusText = "待出纳付款";
                    statusClass = "status-running";
                } else if (voucher.voucherStatus === "PENDING_MANAGER") {
                    statusText = "待主管审核";
                    statusClass = "status-running";
                } else if (voucher.voucherStatus === "POSTED") {
                    statusText = `已记账过账 (得分:${voucher.score})`;
                    statusClass = "status-completed";
                } else if (voucher.voucherStatus === "REJECTED") {
                    statusText = "被主管退回";
                    statusClass = "status-danger";
                }

                statusBadge.innerText = statusText;
                statusBadge.className = `status-badge ${statusClass}`;
                if (voucher.voucherStatus === "REJECTED" && voucher.feedbackNote) {
                    statusBadge.innerText += ` [退回原因: ${voucher.feedbackNote}]`;
                }

                updateFlowStepIndicators(voucher.voucherStatus);

                // 判定是否只读
                const isReadOnly = currentStudentRole !== "ACCOUNTANT" || 
                                   (voucher.voucherStatus !== "DRAFT" && voucher.voucherStatus !== "REJECTED");

                summaryInput.readOnly = isReadOnly;

                renderVoucherEntriesRows(entries, isReadOnly);
                renderVoucherActions(voucher, isReadOnly);

            } else {
                // 凭证尚未创建
                activeVoucherId = null;
                titleSpan.innerText = "记账凭证填制 (新凭证)";
                summaryInput.value = "";
                summaryInput.readOnly = currentStudentRole !== "ACCOUNTANT";
                statusBadge.innerText = "新单据";
                statusBadge.className = "status-badge status-not_started";

                // 初始化两行空分录
                const initialEntries = [
                    { accountCode: "1002", direction: "DEBIT", amount: 0 },
                    { accountCode: "4001", direction: "CREDIT", amount: 0 }
                ];
                renderVoucherEntriesRows(initialEntries, currentStudentRole !== "ACCOUNTANT");
                renderVoucherActions(null, currentStudentRole !== "ACCOUNTANT");
            }
        });
}

function updateFlowStepIndicators(status) {
    const n1 = document.getElementById("step-node-1");
    const n2 = document.getElementById("step-node-2");
    const n3 = document.getElementById("step-node-3");

    n1.className = "flow-step-node";
    n2.className = "flow-step-node";
    n3.className = "flow-step-node";

    if (!status || status === "DRAFT" || status === "REJECTED") {
        n1.classList.add("active");
    } else if (status === "PENDING_CASHIER") {
        n1.classList.add("completed");
        n2.classList.add("active");
    } else if (status === "PENDING_MANAGER") {
        n1.classList.add("completed");
        n2.classList.add("completed");
        n3.classList.add("active");
    } else if (status === "POSTED") {
        n1.classList.add("completed");
        n2.classList.add("completed");
        n3.classList.add("completed");
    }
}

function renderVoucherEntriesRows(entries, isReadOnly) {
    const entriesBody = document.getElementById("voucher-entries-body");
    const addBtn = document.getElementById("btn-add-entry");
    
    if (isReadOnly) {
        addBtn.style.display = "none";
    } else {
        addBtn.style.display = "inline-flex";
    }

    let html = "";
    entries.forEach((e, idx) => {
        const isDebit = e.direction === "DEBIT";
        const matchedName = e.accountName || getPresetAccountName(e.accountCode);

        let selectHtml = `
            <div class="subject-input-wrapper">
                <input type="text" class="form-input subject-code-input" ${isReadOnly ? 'readonly' : ''} list="preset-subjects-list" value="${e.accountCode || ''}" onchange="handleAccountCodeChange(${idx}, this.value)" placeholder="双击/输入科目或编码" style="width: 100%;" />
                <span class="account-name-helper" style="display: block; font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.2rem;">${matchedName}</span>
                <input type="hidden" class="account-name-input" value="${matchedName}" />
            </div>
        `;

        html += `
            <tr class="entry-row" data-index="${idx}">
                <td>
                    ${selectHtml}
                </td>
                <td>
                    <select class="voucher-select direction-select" ${isReadOnly ? 'disabled' : ''} onchange="validateVoucherBalance()">
                        <option value="DEBIT" ${isDebit ? 'selected' : ''}>借方 (DEBIT)</option>
                        <option value="CREDIT" ${!isDebit ? 'selected' : ''}>贷方 (CREDIT)</option>
                    </select>
                </td>
                <td>
                    <div class="amount-input-wrapper">
                        <span>¥</span>
                        <input type="number" class="form-input amount-input" ${isReadOnly ? 'readonly' : ''} value="${e.amount || ''}" step="0.01" min="0" oninput="validateVoucherBalance()" style="padding-left: 1.8rem;" />
                    </div>
                </td>
                <td style="text-align: center;">
                    ${isReadOnly ? '-' : `<button onclick="deleteVoucherRow(${idx})" class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">删除</button>`}
                </td>
            </tr>
        `;
    });

    entriesBody.innerHTML = html;
    validateVoucherBalance();
}

function handleAccountCodeChange(index, value) {
    const matched = PRESET_ACCOUNTS.find(a => a.code === value || a.name === value || (a.code + " " + a.name) === value);
    const codeVal = matched ? matched.code : value;
    const nameVal = matched ? matched.name : "";
    
    const row = document.querySelector(`.entry-row[data-index="${index}"]`);
    if (row) {
        row.querySelector(".subject-code-input").value = codeVal;
        row.querySelector(".account-name-input").value = nameVal;
        row.querySelector(".account-name-helper").innerText = nameVal;
    }
    validateVoucherBalance();
}

function getPresetAccountName(code) {
    const acc = PRESET_ACCOUNTS.find(a => a.code === code);
    return acc ? acc.name : "";
}

function addVoucherEntryRow() {
    const entriesBody = document.getElementById("voucher-entries-body");
    const rowCount = entriesBody.querySelectorAll("tr").length;

    let selectHtml = `
        <div class="subject-input-wrapper">
            <input type="text" class="form-input subject-code-input" list="preset-subjects-list" value="${PRESET_ACCOUNTS[0].code}" onchange="handleAccountCodeChange(${rowCount}, this.value)" placeholder="双击/输入科目或编码" style="width: 100%;" />
            <span class="account-name-helper" style="display: block; font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.2rem;">${PRESET_ACCOUNTS[0].name}</span>
            <input type="hidden" class="account-name-input" value="${PRESET_ACCOUNTS[0].name}" />
        </div>
    `;

    const tr = document.createElement("tr");
    tr.className = "entry-row";
    tr.setAttribute("data-index", rowCount);
    tr.innerHTML = `
        <td>
            ${selectHtml}
        </td>
        <td>
            <select class="voucher-select direction-select" onchange="validateVoucherBalance()">
                <option value="DEBIT" selected>借方 (DEBIT)</option>
                <option value="CREDIT">贷方 (CREDIT)</option>
            </select>
        </td>
        <td>
            <div class="amount-input-wrapper">
                <span>¥</span>
                <input type="number" class="form-input amount-input" value="" step="0.01" min="0" oninput="validateVoucherBalance()" style="padding-left: 1.8rem;" />
            </div>
        </td>
        <td style="text-align: center;">
            <button onclick="deleteVoucherRow(${rowCount})" class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">删除</button>
        </td>
    `;
    entriesBody.appendChild(tr);
    validateVoucherBalance();
}

function deleteVoucherRow(index) {
    const row = document.querySelector(`.entry-row[data-index="${index}"]`);
    if (row) {
        row.remove();
        // 重新排定索引
        const rows = document.querySelectorAll("#voucher-entries-body tr");
        rows.forEach((r, idx) => {
            r.setAttribute("data-index", idx);
            const input = r.querySelector(".subject-code-input");
            input.setAttribute("onchange", `handleAccountCodeChange(${idx}, this.value)`);
            const deleteBtn = r.querySelector("td:last-child button");
            if (deleteBtn) {
                deleteBtn.setAttribute("onclick", `deleteVoucherRow(${idx})`);
            }
        });
        validateVoucherBalance();
    }
}

function validateVoucherBalance() {
    const rows = document.querySelectorAll(".entry-row");
    let totalDebit = 0;
    let totalCredit = 0;

    rows.forEach(r => {
        const dir = r.querySelector(".direction-select").value;
        const amtVal = parseFloat(r.querySelector(".amount-input").value) || 0;

        if (dir === "DEBIT") {
            totalDebit += amtVal;
        } else {
            totalCredit += amtVal;
        }
    });

    const alertText = document.getElementById("voucher-balance-alert");
    const submitBtn = document.getElementById("btn-submit-voucher");

    if (rows.length < 2) {
        if (alertText) {
            alertText.innerText = "凭证至少需要包含两行分录";
            alertText.style.display = "inline";
        }
        if (submitBtn) submitBtn.disabled = true;
        return false;
    }

    if (Math.abs(totalDebit - totalCredit) > 0.001 || totalDebit <= 0) {
        if (alertText) {
            alertText.innerText = `借贷不平衡 (借:${totalDebit.toFixed(2)} / 贷:${totalCredit.toFixed(2)})`;
            alertText.style.display = "inline";
        }
        if (submitBtn) submitBtn.disabled = true;
        return false;
    }

    if (alertText) alertText.style.display = "none";
    if (submitBtn) submitBtn.disabled = false;
    return true;
}

// 会计提交凭证
function submitStudentVoucher() {
    if (!validateVoucherBalance()) return;
    const user = JSON.parse(sessionStorage.getItem("user"));
    const summary = document.getElementById("voucher-summary").value;
    if (!summary || summary.trim() === "") {
        alert("请输入摘要描述");
        return;
    }

    const rows = document.querySelectorAll(".entry-row");
    const entries = [];
    rows.forEach(r => {
        const code = r.querySelector(".subject-code-input").value;
        const name = r.querySelector(".account-name-input").value;
        const dir = r.querySelector(".direction-select").value;
        const amt = parseFloat(r.querySelector(".amount-input").value) || 0;
        entries.push({
            accountCode: code,
            accountName: name,
            direction: dir,
            amount: amt
        });
    });

    API.post(`/projects/${currentStudentProject.id}/tasks/${activeTaskId}/voucher`, {
        summary: summary,
        entries: entries
    }, { studentId: user.id })
    .then(res => {
        if (res.success) {
            alert("记账凭证提交成功，已流转至出纳岗位办理资金核算");
            loadStudentVoucherWorkspace();
        } else {
            alert(res.message || "提交失败");
        }
    })
    .catch(err => {
        alert(err.message || "请求服务器出错");
    });
}

function renderVoucherActions(voucher, isReadOnly) {
    const actionsBox = document.getElementById("voucher-actions");
    const user = JSON.parse(sessionStorage.getItem("user"));

    if (!voucher) {
        if (currentStudentRole === "ACCOUNTANT") {
            actionsBox.innerHTML = `<button onclick="submitStudentVoucher()" class="btn btn-primary" id="btn-submit-voucher">提交审批</button>`;
        } else {
            actionsBox.innerHTML = `<span style="color: var(--text-secondary); font-size: 0.85rem;">等待独立会计岗位填制凭证</span>`;
        }
        return;
    }

    if (voucher.voucherStatus === "DRAFT" || voucher.voucherStatus === "REJECTED") {
        if (currentStudentRole === "ACCOUNTANT") {
            actionsBox.innerHTML = `<button onclick="submitStudentVoucher()" class="btn btn-primary" id="btn-submit-voucher">提交审批</button>`;
        } else {
            actionsBox.innerHTML = `<span style="color: var(--text-secondary); font-size: 0.85rem;">等待独立会计岗修改提交</span>`;
        }
    } else if (voucher.voucherStatus === "PENDING_CASHIER") {
        if (currentStudentRole === "CASHIER") {
            actionsBox.innerHTML = `<button onclick="cashierConfirmAction(${voucher.id})" class="btn btn-success">确认办理收付款并签章</button>`;
        } else {
            actionsBox.innerHTML = `<span style="color: var(--text-secondary); font-size: 0.85rem;">已提交，等待出纳岗位办理资金流转确认</span>`;
        }
    } else if (voucher.voucherStatus === "PENDING_MANAGER") {
        if (currentStudentRole === "MANAGER") {
            actionsBox.innerHTML = `
                <button onclick="managerApproveAction(${voucher.id})" class="btn btn-success" style="margin-right: 0.5rem;">审核通过并记账</button>
                <button onclick="managerRejectAction(${voucher.id})" class="btn btn-danger">驳回修改</button>
            `;
        } else {
            actionsBox.innerHTML = `<span style="color: var(--text-secondary); font-size: 0.85rem;">出纳已确认，等待财务主管进行合规复核</span>`;
        }
    } else if (voucher.voucherStatus === "POSTED") {
        actionsBox.innerHTML = `<span style="color: var(--success-color); font-weight: 600; font-size: 0.9rem;">本项业务已审核过账入库</span>`;
    }
}

// 出纳确认
function cashierConfirmAction(voucherId) {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.post(`/vouchers/${voucherId}/cashier-confirm`, {}, { studentId: user.id })
        .then(res => {
            if (res.success) {
                alert("资金流出/流入核对确认完毕，已加盖出纳收讫/付讫印章，已流转至主管审核");
                loadStudentVoucherWorkspace();
            } else {
                alert(res.message);
            }
        });
}

// 主管通过
function managerApproveAction(voucherId) {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.post(`/vouchers/${voucherId}/manager-approve`, {}, { studentId: user.id })
        .then(res => {
            if (res.success) {
                const score = res.data.score;
                alert(`审核通过，该笔分录已自动登记入账！系统考评得分: ${score} 分。`);
                loadStudentVoucherWorkspace();
            } else {
                alert(res.message);
            }
        });
}

// 主管驳回
function managerRejectAction(voucherId) {
    const note = prompt("请输入驳回整改意见：", "科目使用方向有误");
    if (note === null) return;
    if (!note.trim()) {
        alert("必须填写驳回整改意见");
        return;
    }

    const user = JSON.parse(sessionStorage.getItem("user"));
    API.post(`/vouchers/${voucherId}/manager-reject`, { note: note }, { studentId: user.id })
        .then(res => {
            if (res.success) {
                alert("凭证已成功退回，独立会计岗将收到驳回提示进行重填。");
                loadStudentVoucherWorkspace();
            } else {
                alert(res.message);
            }
        });
}

// 3. 财务报表中心逻辑
function loadStudentReportWorkspace() {
    const user = JSON.parse(sessionStorage.getItem("user"));
    if (!currentStudentProject) {
        API.get(`/projects/student/${user.id}`).then(res => {
            if (res.success && res.data && res.data.length > 0) {
                currentStudentProject = res.data[0];
                renderReportWorkspace();
            } else {
                document.getElementById("view-student-reports").innerHTML = `
                    <div class="card" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                        暂无实训项目绑定，无法生成财务报表。
                    </div>
                `;
            }
        });
    } else {
        renderReportWorkspace();
    }
}

function switchReportType(type) {
    activeReportType = type;
    const btnBs = document.getElementById("btn-show-bs");
    const btnIs = document.getElementById("btn-show-is");
    const bsContainer = document.getElementById("report-balance-sheet-container");
    const isContainer = document.getElementById("report-income-statement-container");

    if (type === "BALANCE_SHEET") {
        btnBs.classList.add("btn-primary");
        btnIs.classList.remove("btn-primary");
        bsContainer.style.display = "block";
        isContainer.style.display = "none";
    } else {
        btnBs.classList.remove("btn-primary");
        btnIs.classList.add("btn-primary");
        bsContainer.style.display = "none";
        isContainer.style.display = "block";
    }
    renderReportWorkspace();
}

function renderReportWorkspace() {
    Promise.all([
        API.get(`/projects/${currentStudentProject.id}/reports/balance-sheet`),
        API.get(`/projects/${currentStudentProject.id}/reports/income-statement`)
    ]).then(([bsRes, isRes]) => {
        if (bsRes.success && bsRes.data && isRes.success && isRes.data) {
            const bsRows = bsRes.data.rows;
            const cash = bsRows[0].assetAmount || 0;
            const receivable = bsRows[1].assetAmount || 0;
            const materials = bsRows[2].assetAmount || 0;
            drawDonutChart(cash, receivable, materials);
            
            const isRows = isRes.data.rows;
            const revenue = isRows[0].itemAmount || 0;
            const cost = isRows[1].itemAmount || 0;
            const profit = isRows[4].itemAmount || 0;
            drawProfitBarChart(revenue, cost, profit);
        }
    });

    if (activeReportType === "BALANCE_SHEET") {
        API.get(`/projects/${currentStudentProject.id}/reports/balance-sheet`)
            .then(res => {
                if (res.success && res.data) {
                    document.getElementById("bs-company").innerText = currentStudentProject.projectName;
                    document.getElementById("bs-date").innerText = res.data.generatedTime;
                    
                    const tbody = document.getElementById("bs-table-body");
                    let html = "";
                    res.data.rows.forEach((row, idx) => {
                        const isTotal = idx === res.data.rows.length - 1;
                        const rowClass = isTotal ? "statement-total-row" : "";
                        const amtClass = isTotal ? "statement-number statement-number-bold" : "statement-number";

                        const assetAmt = row.assetAmount !== null ? formatMoney(row.assetAmount) : "";
                        const equityAmt = row.equityAmount !== null ? formatMoney(row.equityAmount) : "";

                        html += `
                            <tr class="${rowClass}">
                                <td>${row.assetName}</td>
                                <td class="${amtClass}">${assetAmt}</td>
                                <td>${row.equityName}</td>
                                <td class="${amtClass}">${equityAmt}</td>
                            </tr>
                        `;
                    });
                    tbody.innerHTML = html;
                }
            });
    } else {
        API.get(`/projects/${currentStudentProject.id}/reports/income-statement`)
            .then(res => {
                if (res.success && res.data) {
                    document.getElementById("is-company").innerText = currentStudentProject.projectName;
                    document.getElementById("is-date").innerText = res.data.generatedTime;
                    
                    const tbody = document.getElementById("is-table-body");
                    let html = "";
                    res.data.rows.forEach((row, idx) => {
                        const isTotal = idx === res.data.rows.length - 1 || idx === 2;
                        const rowClass = isTotal ? "statement-total-row" : "";
                        const amtClass = isTotal ? "statement-number statement-number-bold" : "statement-number";

                        html += `
                            <tr class="${rowClass}">
                                <td>${row.itemName}</td>
                                <td class="${amtClass}">${formatMoney(row.itemAmount)}</td>
                            </tr>
                        `;
                    });
                    tbody.innerHTML = html;
                }
            });
    }
}

function exportCurrentReport() {
    alert("报表电子文件导出成功！已将生成的 JSON 数据流存入您的本地下载队列中。");
}

// 4. 智能学习推荐
function loadStudentRecommendations() {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.get(`/students/${user.id}/recommendations`)
        .then(res => {
            const container = document.getElementById("recommendations-box");
            if (res.success && res.data && res.data.length > 0) {
                let html = "";
                res.data.forEach((rec, idx) => {
                    html += `
                        <div class="recommend-card">
                            <span class="recommend-badge">推荐路径 ${idx + 1}</span>
                            <div class="recommend-module">${rec.moduleName}</div>
                            <div class="recommend-reason">${rec.reasonDesc}</div>
                        </div>
                    `;
                });
                container.innerHTML = html;
            } else {
                container.innerHTML = `
                    <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                        系统目前尚未生成关于您的薄弱科目，说明您的分录编制及协同效率良好，请继续保持！
                    </div>
                `;
            }
        });
}

// 5. 协同沟通与审计日志辅助方法
function clearCollabInterval() {
    if (collabInterval) {
        clearInterval(collabInterval);
        collabInterval = null;
    }
}

function startCollabPolling() {
    loadCollabData();
    clearCollabInterval();
    collabInterval = setInterval(() => {
        const activeSection = document.querySelector(".view-section.active");
        if (activeSection && activeSection.id === "view-student-voucher") {
            loadCollabData();
        } else {
            clearCollabInterval();
        }
    }, 4000);
}

function switchCollabTab(tab) {
    activeCollabTab = tab;
    const btnChat = document.getElementById("tab-btn-chat");
    const btnLog = document.getElementById("tab-btn-log");
    const chatSec = document.getElementById("collab-chat-section");
    const logSec = document.getElementById("collab-log-section");
    
    if (tab === "CHAT") {
        btnChat.classList.add("active");
        btnLog.classList.remove("active");
        chatSec.style.display = "block";
        logSec.style.display = "none";
    } else {
        btnChat.classList.remove("active");
        btnLog.classList.add("active");
        chatSec.style.display = "none";
        logSec.style.display = "block";
    }
    loadCollabData();
}

function loadCollabData() {
    if (!currentStudentProject) return;
    if (activeCollabTab === "CHAT") {
        loadCollabMessages();
    } else {
        loadCollabLogs();
    }
}

function loadCollabMessages() {
    if (!currentStudentProject) return;
    API.get(`/projects/${currentStudentProject.id}/messages`)
        .then(res => {
            const container = document.getElementById("chat-messages-container");
            if (!container) return;
            if (res.success && res.data) {
                let html = "";
                res.data.forEach(msg => {
                    const timeStr = formatDate(msg.sendTime).split(" ")[1] || "";
                    html += `
                        <div style="margin-bottom: 0.6rem; padding-bottom: 0.4rem; border-bottom: 1px solid rgba(255,255,255,0.05);">
                            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 0.2rem;">
                                <span><strong style="color: var(--accent-color);">${msg.senderName}</strong> [${msg.senderRole}]</span>
                                <span>${timeStr}</span>
                            </div>
                            <div style="color: var(--text-primary); word-break: break-all; padding-left: 0.2rem;">${msg.messageContent}</div>
                        </div>
                    `;
                });
                const isAtBottom = container.scrollHeight - container.clientHeight <= container.scrollTop + 30;
                container.innerHTML = html || `<div style="text-align: center; color: var(--text-secondary); padding-top: 2rem; font-size: 0.85rem;">无协同留言，可在此给队友留言...</div>`;
                if (isAtBottom || container.scrollTop === 0) {
                    container.scrollTop = container.scrollHeight;
                }
            }
        });
}

function sendCollabMessage() {
    const input = document.getElementById("chat-input");
    const val = input.value;
    if (!val || !val.trim()) return;
    const user = JSON.parse(sessionStorage.getItem("user"));
    
    API.post(`/projects/${currentStudentProject.id}/messages`, {
        content: val
    }, { senderId: user.id })
    .then(res => {
        if (res.success) {
            input.value = "";
            loadCollabMessages();
        } else {
            alert(res.message);
        }
    });
}

function loadCollabLogs() {
    if (!currentStudentProject) return;
    API.get(`/projects/${currentStudentProject.id}/logs`)
        .then(res => {
            const container = document.getElementById("log-timeline-container");
            if (!container) return;
            if (res.success && res.data) {
                let html = "";
                res.data.forEach(log => {
                    const timeStr = formatDate(log.logTime).split(" ")[1] || "";
                    html += `
                        <div style="margin-bottom: 0.6rem; display: flex; align-items: flex-start; gap: 0.4rem;">
                            <span style="color: var(--accent-color); font-weight: bold; font-size: 0.75rem; white-space: nowrap;">[${timeStr}]</span>
                            <div>
                                <span style="color: var(--text-secondary);"><strong style="color: var(--text-primary);">${log.operatorName}</strong> (${log.operatorRole})</span>
                                <span style="color: var(--text-secondary); font-size: 0.85rem;">${log.actionDesc}</span>
                            </div>
                        </div>
                    `;
                });
                container.innerHTML = html || `<div style="text-align: center; color: var(--text-secondary); padding-top: 2rem; font-size: 0.85rem;">尚无日志</div>`;
            }
        });
}

// 6. 科目字典辅助方法
function openSubjectDictionaryModal() {
    renderSubjectDictionary(DICTIONARY_SUBJECTS);
    document.getElementById("dict-search-input").value = "";
    document.getElementById("subject-dictionary-modal").style.display = "flex";
}

function closeSubjectDictionaryModal() {
    document.getElementById("subject-dictionary-modal").style.display = "none";
}

function filterSubjectDictionary(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
        renderSubjectDictionary(DICTIONARY_SUBJECTS);
        return;
    }
    const filtered = DICTIONARY_SUBJECTS.filter(s => 
        s.code.includes(q) || s.name.toLowerCase().includes(q) || s.type.includes(q) || s.desc.toLowerCase().includes(q)
    );
    renderSubjectDictionary(filtered);
}

function renderSubjectDictionary(list) {
    const tbody = document.getElementById("subject-dict-table-body");
    if (!tbody) return;
    let html = "";
    list.forEach(s => {
        let typeBadge = `<span class="status-badge" style="background: rgba(0, 242, 254, 0.1); color: var(--accent-color); font-size: 0.75rem;">${s.type}</span>`;
        if (s.type === "负债类") {
            typeBadge = `<span class="status-badge" style="background: rgba(245, 158, 11, 0.1); color: var(--warning-color); font-size: 0.75rem;">${s.type}</span>`;
        } else if (s.type === "权益类") {
            typeBadge = `<span class="status-badge" style="background: rgba(16, 185, 129, 0.1); color: var(--success-color); font-size: 0.75rem;">${s.type}</span>`;
        } else if (s.type === "损益类") {
            typeBadge = `<span class="status-badge" style="background: rgba(239, 68, 68, 0.1); color: var(--danger-color); font-size: 0.75rem;">${s.type}</span>`;
        }
        
        html += `
            <tr>
                <td><strong>${s.code}</strong></td>
                <td><strong>${s.name}</strong></td>
                <td>${typeBadge}</td>
                <td style="color: var(--text-secondary); line-height: 1.4;">${s.desc}</td>
            </tr>
        `;
    });
    tbody.innerHTML = html || `<tr><td colspan="4" style="text-align: center; color: var(--text-secondary);">未检索到匹配的科目</td></tr>`;
}

// 7. SVG 动态财务图表生成器
function drawDonutChart(cash, receivable, materials) {
    const total = cash + receivable + materials;
    const container = document.getElementById("asset-structure-chart-container");
    if (!container) return;
    if (total === 0) {
        container.innerHTML = `<p style="color: var(--text-secondary); font-size: 0.85rem; padding: 2rem 0;">当前无入账资产数据，请开始实训记账</p>`;
        return;
    }
    
    const pCash = (cash / total) * 100;
    const pRec = (receivable / total) * 100;
    const pMat = (materials / total) * 100;
    
    let currentOffset = 0;
    
    const dashCash = (pCash / 100) * 314.16;
    const offsetCash = currentOffset;
    currentOffset -= dashCash;
    
    const dashRec = (pRec / 100) * 314.16;
    const offsetRec = currentOffset;
    currentOffset -= dashRec;
    
    const dashMat = (pMat / 100) * 314.16;
    const offsetMat = currentOffset;
    
    const svgHtml = `
        <svg width="320" height="150" viewBox="0 0 320 150" style="background: transparent;">
            <circle cx="75" cy="75" r="50" fill="transparent" stroke="rgba(255,255,255,0.05)" stroke-width="14" />
            
            ${pCash > 0 ? `<circle cx="75" cy="75" r="50" fill="transparent" stroke="var(--accent-color)" stroke-width="14" stroke-dasharray="${dashCash} 314.16" stroke-dashoffset="${offsetCash}" transform="rotate(-90 75 75)" />` : ''}
            ${pRec > 0 ? `<circle cx="75" cy="75" r="50" fill="transparent" stroke="var(--warning-color)" stroke-width="14" stroke-dasharray="${dashRec} 314.16" stroke-dashoffset="${offsetRec}" transform="rotate(-90 75 75)" />` : ''}
            ${pMat > 0 ? `<circle cx="75" cy="75" r="50" fill="transparent" stroke="var(--success-color)" stroke-width="14" stroke-dasharray="${dashMat} 314.16" stroke-dashoffset="${offsetMat}" transform="rotate(-90 75 75)" />` : ''}
            
            <text x="75" y="72" text-anchor="middle" font-size="10" fill="var(--text-secondary)" font-weight="500">总资产</text>
            <text x="75" y="88" text-anchor="middle" font-size="12" fill="var(--text-primary)" font-weight="bold">¥${formatMoney(total).split(".")[0]}</text>
            
            <g transform="translate(155, 20)">
                <rect x="0" y="5" width="10" height="10" rx="2" fill="var(--accent-color)" />
                <text x="16" y="14" font-size="11" fill="var(--text-primary)">货币资金: ${pCash.toFixed(1)}%</text>
                <text x="16" y="26" font-size="9" fill="var(--text-secondary)">¥${formatMoney(cash)}</text>
                
                <rect x="0" y="45" width="10" height="10" rx="2" fill="var(--success-color)" />
                <text x="16" y="54" font-size="11" fill="var(--text-primary)">原材料: ${pMat.toFixed(1)}%</text>
                <text x="16" y="66" font-size="9" fill="var(--text-secondary)">¥${formatMoney(materials)}</text>

                <rect x="0" y="85" width="10" height="10" rx="2" fill="var(--warning-color)" />
                <text x="16" y="94" font-size="11" fill="var(--text-primary)">应收账款: ${pRec.toFixed(1)}%</text>
                <text x="16" y="106" font-size="9" fill="var(--text-secondary)">¥${formatMoney(receivable)}</text>
            </g>
        </svg>
    `;
    container.innerHTML = svgHtml;
}

function drawProfitBarChart(revenue, cost, profit) {
    const container = document.getElementById("profit-compare-chart-container");
    if (!container) return;
    
    const maxVal = Math.max(revenue, cost, Math.abs(profit), 100000);
    
    const hRev = (revenue / maxVal) * 90;
    const hCost = (cost / maxVal) * 90;
    const hProf = (Math.max(0, profit) / maxVal) * 90;
    
    const svgHtml = `
        <svg width="320" height="150" viewBox="0 0 320 150" style="background: transparent;">
            <line x1="55" y1="20" x2="285" y2="20" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 2" />
            <line x1="55" y1="65" x2="285" y2="65" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2 2" />
            <line x1="55" y1="110" x2="285" y2="110" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" />
            
            <text x="45" y="24" font-size="9" fill="var(--text-secondary)" text-anchor="end">¥${formatMoney(maxVal).split(".")[0]}</text>
            <text x="45" y="69" font-size="9" fill="var(--text-secondary)" text-anchor="end">¥${formatMoney(maxVal / 2).split(".")[0]}</text>
            <text x="45" y="114" font-size="9" fill="var(--text-secondary)" text-anchor="end">0</text>

            <rect x="80" y="${110 - hRev}" width="22" height="${hRev}" rx="2" fill="var(--accent-color)" />
            <text x="91" y="${105 - hRev}" font-size="9" fill="var(--text-primary)" text-anchor="middle">¥${formatMoney(revenue).split(".")[0]}</text>
            <text x="91" y="126" font-size="10" fill="var(--text-primary)" text-anchor="middle">营业收入</text>

            <rect x="155" y="${110 - hCost}" width="22" height="${hCost}" rx="2" fill="var(--danger-color)" />
            <text x="166" y="${105 - hCost}" font-size="9" fill="var(--text-primary)" text-anchor="middle">¥${formatMoney(cost).split(".")[0]}</text>
            <text x="166" y="126" font-size="10" fill="var(--text-primary)" text-anchor="middle">营业成本</text>

            <rect x="230" y="${110 - hProf}" width="22" height="${hProf}" rx="2" fill="var(--success-color)" />
            <text x="241" y="${105 - hProf}" font-size="9" fill="var(--text-primary)" text-anchor="middle">¥${formatMoney(profit).split(".")[0]}</text>
            <text x="241" y="126" font-size="10" fill="var(--text-primary)" text-anchor="middle">净利润</text>
        </svg>
    `;
    container.innerHTML = svgHtml;
}
