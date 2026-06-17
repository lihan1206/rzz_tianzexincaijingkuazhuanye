let activeTeacherProjectId = null;
let activeAssignStudentId = null;
let activeScoringVoucherId = null;

// 1. 项目管理逻辑
function loadTeacherProjects() {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.get(`/projects/teacher/${user.id}`)
        .then(res => {
            const tbody = document.getElementById("teacher-projects-body");
            if (res.success && res.data && res.data.length > 0) {
                let html = "";
                res.data.forEach(project => {
                    let statusText = "未启动";
                    let actionHtml = `<button onclick="startTeacherProject(${project.id})" class="btn btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">启动项目</button>`;
                    
                    if (project.projectStatus === "RUNNING") {
                        statusText = "进行中";
                        actionHtml = `<button onclick="completeTeacherProject(${project.id})" class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">结课归档</button>`;
                    } else if (project.projectStatus === "COMPLETED") {
                        statusText = "已结课";
                        actionHtml = `<span style="color: var(--text-muted); font-size: 0.8rem;">无操作</span>`;
                    }

                    html += `
                        <tr>
                            <td><strong>${project.projectName}</strong><br/><small style="color:var(--text-secondary);">${project.projectDesc || ''}</small></td>
                            <td><span class="status-badge status-${project.projectStatus.toLowerCase()}">${statusText}</span></td>
                            <td>${formatDate(project.createTime)}</td>
                            <td>${actionHtml}</td>
                        </tr>
                    `;
                });
                tbody.innerHTML = html;
            } else {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                            您尚未创建任何实训班级，请在右侧填写信息创建。
                        </td>
                    </tr>
                `;
            }
        });
}

function handleCreateProject(e) {
    e.preventDefault();
    const user = JSON.parse(sessionStorage.getItem("user"));
    const name = document.getElementById("new-project-name").value;
    const desc = document.getElementById("new-project-desc").value;

    API.post("/projects", {
        projectName: name,
        projectDesc: desc,
        teacherId: user.id
    })
    .then(res => {
        if (res.success) {
            alert("新建实训班级成功");
            document.getElementById("createProjectForm").reset();
            loadTeacherProjects();
        } else {
            alert(res.message);
        }
    })
    .catch(err => alert("创建失败: " + err.message));
}

function startTeacherProject(projectId) {
    API.post(`/projects/${projectId}/start`)
        .then(res => {
            if (res.success) {
                alert("实训项目启动，学生端协同功能已解锁");
                loadTeacherProjects();
            }
        });
}

function completeTeacherProject(projectId) {
    if (!confirm("确认对该项目进行结课结账吗？结课后学生将无法修改凭证分录。")) return;
    API.post(`/projects/${projectId}/complete`)
        .then(res => {
            if (res.success) {
                alert("项目已结课，实训报告生成锁定");
                loadTeacherProjects();
            }
        });
}

// 2. 岗位成员分配逻辑
function loadTeacherMembersConfig() {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.get(`/projects/teacher/${user.id}`)
        .then(res => {
            const selector = document.getElementById("teacher-project-selector");
            if (res.success && res.data && res.data.length > 0) {
                let html = "";
                res.data.forEach(p => {
                    html += `<option value="${p.id}">${p.projectName}</option>`;
                });
                selector.innerHTML = html;

                if (!activeTeacherProjectId) {
                    activeTeacherProjectId = res.data[0].id;
                }
                selector.value = activeTeacherProjectId;
                loadProjectMembersPanel(activeTeacherProjectId);
            } else {
                selector.innerHTML = `<option value="">请先创建项目</option>`;
                document.getElementById("teacher-student-list").innerHTML = `<p style="padding: 1rem; color: var(--text-secondary);">无可用项目</p>`;
            }
        });
}

function loadProjectMembersPanel(projectId) {
    if (!projectId) return;
    activeTeacherProjectId = projectId;
    activeAssignStudentId = null;

    // 禁用右侧提交按钮，重置名字显示
    document.getElementById("btn-submit-assign").disabled = true;
    document.getElementById("assign-target-student").innerText = "请选择左侧学生进行岗位分派";

    // 1. 获取该项目成员已分配情况
    API.get(`/projects/${projectId}/members`)
        .then(memberRes => {
            const memberMap = {}; // studentId -> role
            if (memberRes.success && memberRes.data) {
                memberRes.data.forEach(m => {
                    memberMap[m.studentId] = m.memberRole;
                });
            }

            // 2. 获取系统中所有的学生列表
            API.get("/auth/students")
                .then(stuRes => {
                    const studentBox = document.getElementById("teacher-student-list");
                    if (stuRes.success && stuRes.data) {
                        let html = "";
                        stuRes.data.forEach(student => {
                            const assignedRole = memberMap[student.id];
                            let roleDesc = "未指派";
                            let badgeStyle = "background: rgba(255,255,255,0.05); color: var(--text-secondary);";

                            if (assignedRole === "ACCOUNTANT") {
                                roleDesc = "会计岗位";
                                badgeStyle = "background: rgba(0, 242, 254, 0.1); color: var(--accent-color); border: 1px solid rgba(0, 242, 254, 0.2);";
                            } else if (assignedRole === "CASHIER") {
                                roleDesc = "出纳岗位";
                                badgeStyle = "background: rgba(16, 185, 129, 0.1); color: var(--success-color); border: 1px solid rgba(16, 185, 129, 0.2);";
                            } else if (assignedRole === "MANAGER") {
                                roleDesc = "主管岗位";
                                badgeStyle = "background: rgba(245, 158, 11, 0.1); color: var(--warning-color); border: 1px solid rgba(245, 158, 11, 0.2);";
                            }

                            html += `
                                <div class="student-selector-item" id="stu-item-${student.id}" onclick="selectStudentForAssignment(${student.id}, '${student.realName}')">
                                    <span><strong>${student.realName}</strong> (${student.username})</span>
                                    <span class="status-badge" style="${badgeStyle}">${roleDesc}</span>
                                </div>
                            `;
                        });
                        studentBox.innerHTML = html;
                    }
                });
        });
}

function selectStudentForAssignment(studentId, realName) {
    activeAssignStudentId = studentId;

    // 清除其他高亮
    const items = document.querySelectorAll(".student-selector-item");
    items.forEach(i => i.classList.remove("active"));

    // 添加高亮
    document.getElementById(`stu-item-${studentId}`).classList.add("active");

    // 启用表单
    document.getElementById("btn-submit-assign").disabled = false;
    document.getElementById("assign-target-student").innerText = `已选中：${realName}，指派角色分配`;
}

function submitRoleAssignment() {
    if (!activeTeacherProjectId || !activeAssignStudentId) return;
    const role = document.getElementById("assign-role-selector").value;

    API.post(`/projects/${activeTeacherProjectId}/assign`, {
        studentId: activeAssignStudentId,
        memberRole: role
    })
    .then(res => {
        if (res.success) {
            alert("实训成员岗位指派成功！");
            loadProjectMembersPanel(activeTeacherProjectId);
        } else {
            alert(res.message);
        }
    });
}

// 3. 凭证考评与成绩评定逻辑
function loadTeacherScoringConfig() {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.get(`/projects/teacher/${user.id}`)
        .then(res => {
            const selector = document.getElementById("scoring-project-selector");
            if (res.success && res.data && res.data.length > 0) {
                let html = "";
                res.data.forEach(p => {
                    html += `<option value="${p.id}">${p.projectName}</option>`;
                });
                selector.innerHTML = html;

                if (!activeTeacherProjectId) {
                    activeTeacherProjectId = res.data[0].id;
                }
                selector.value = activeTeacherProjectId;
                loadScoringPanel(activeTeacherProjectId);
            } else {
                selector.innerHTML = `<option value="">请先创建项目</option>`;
                document.getElementById("teacher-scoring-body").innerHTML = `
                    <tr>
                        <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                            无可用项目
                        </td>
                    </tr>
                `;
            }
        });
}

function loadScoringPanel(projectId) {
    if (!projectId) return;
    activeTeacherProjectId = projectId;

    API.get(`/projects/${projectId}/tasks`)
        .then(taskRes => {
            const tbody = document.getElementById("teacher-scoring-body");
            if (taskRes.success && taskRes.data) {
                const tasks = taskRes.data;
                const promises = tasks.map(task => 
                    API.get(`/projects/${projectId}/tasks/${task.id}/voucher`).then(res => ({
                        task: task,
                        voucherRes: res
                    }))
                );

                Promise.all(promises).then(results => {
                    let html = "";
                    let hasVouchers = false;

                    // 获取所有的学生账号，以便解析真实姓名
                    API.get("/auth/students").then(stuRes => {
                        const studentMap = {};
                        if (stuRes.success && stuRes.data) {
                            stuRes.data.forEach(s => studentMap[s.id] = s.realName);
                        }

                        results.forEach(item => {
                            const task = item.task;
                            const vRes = item.voucherRes;

                            if (vRes.success && vRes.data) {
                                hasVouchers = true;
                                const voucher = vRes.data.voucher;
                                const creatorName = studentMap[voucher.creatorId] || "学生";
                                const scoreDisplay = voucher.score !== null ? `${voucher.score.toFixed(2)}` : "未完成评定";
                                const noteDisplay = voucher.feedbackNote || "无评语";

                                html += `
                                    <tr>
                                        <td><strong>${voucher.voucherNo}</strong></td>
                                        <td>${voucher.summary}<br/><small style="color:var(--text-secondary);">来自任务：${task.taskTitle}</small></td>
                                        <td>${creatorName}</td>
                                        <td><span style="color:var(--accent-color); font-weight:600;">${scoreDisplay}</span></td>
                                        <td><strong>${scoreDisplay}</strong></td>
                                        <td><span style="font-size:0.8rem; color:var(--text-secondary);">${noteDisplay}</span></td>
                                        <td>
                                            <button onclick="openScoreModal(${voucher.id}, ${voucher.score || 100}, '${voucher.feedbackNote || ''}')" class="btn btn-primary" style="padding:0.3rem 0.6rem; font-size:0.8rem;">评定成绩</button>
                                        </td>
                                    </tr>
                                `;
                            }
                        });

                        if (!hasVouchers) {
                            tbody.innerHTML = `
                                <tr>
                                    <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                                        当前项目尚无学生提交入账凭证，待学生完成后在此统一打分评定。
                                    </td>
                                </tr>
                            `;
                        } else {
                            tbody.innerHTML = html;
                        }
                    });
                });
            }
        });
}

function openScoreModal(voucherId, defaultScore, defaultNote) {
    activeScoringVoucherId = voucherId;
    document.getElementById("manual-score").value = defaultScore;
    document.getElementById("manual-feedback").value = defaultNote;
    document.getElementById("teacher-score-modal").style.display = "flex";
}

function closeScoreModal() {
    document.getElementById("teacher-score-modal").style.display = "none";
}

function submitManualScore() {
    if (!activeScoringVoucherId) return;
    const scoreVal = parseFloat(document.getElementById("manual-score").value);
    const feedbackVal = document.getElementById("manual-feedback").value;

    if (isNaN(scoreVal) || scoreVal < 0 || scoreVal > 100) {
        alert("请输入有效的考核得分 (0-100)");
        return;
    }

    API.post(`/vouchers/${activeScoringVoucherId}/teacher-score`, {
        score: scoreVal,
        feedbackNote: feedbackVal
    })
    .then(res => {
        if (res.success) {
            alert("成绩及批改评语保存完成！");
            closeScoreModal();
            loadScoringPanel(activeTeacherProjectId);
        } else {
            alert(res.message);
        }
    })
    .catch(err => alert("评分操作异常：" + err.message));
}

// 4. 自定义任务发布逻辑
function loadTeacherTasksConfig() {
    const user = JSON.parse(sessionStorage.getItem("user"));
    API.get(`/projects/teacher/${user.id}`)
        .then(res => {
            const selector = document.getElementById("tasks-project-selector");
            if (res.success && res.data && res.data.length > 0) {
                let html = "";
                res.data.forEach(p => {
                    html += `<option value="${p.id}">${p.projectName}</option>`;
                });
                selector.innerHTML = html;

                if (!activeTeacherProjectId) {
                    activeTeacherProjectId = res.data[0].id;
                }
                selector.value = activeTeacherProjectId;
                loadTasksPanel(activeTeacherProjectId);
            } else {
                selector.innerHTML = `<option value="">请先创建项目</option>`;
                document.getElementById("teacher-tasks-body").innerHTML = `
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                            无可用项目
                        </td>
                    </tr>
                `;
            }
        });
}

function loadTasksPanel(projectId) {
    if (!projectId) return;
    activeTeacherProjectId = projectId;

    API.get(`/projects/${projectId}/tasks`)
        .then(res => {
            const tbody = document.getElementById("teacher-tasks-body");
            if (res.success && res.data && res.data.length > 0) {
                let html = "";
                res.data.forEach(task => {
                    let roleDesc = "会计岗";
                    if (task.targetRole === "CASHIER") roleDesc = "出纳岗";
                    else if (task.targetRole === "MANAGER") roleDesc = "主管岗";
                    
                    html += `
                        <tr>
                            <td><strong>${task.sortOrder}</strong></td>
                            <td>
                                <strong>${task.taskTitle}</strong><br/>
                                <small style="color: var(--text-secondary);">${task.taskDesc}</small>
                            </td>
                            <td><span class="status-badge status-running">${roleDesc}</span></td>
                            <td>
                                <button onclick="deleteTeacherTask(${task.id})" class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">删除</button>
                            </td>
                        </tr>
                    `;
                });
                tbody.innerHTML = html;
                document.getElementById("new-task-sort").value = res.data.length + 1;
            } else {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                            当前项目暂未发布业务任务，请在右侧表单中进行发布。
                        </td>
                    </tr>
                `;
                document.getElementById("new-task-sort").value = 1;
            }
        });
}

function handleCreateTask(e) {
    e.preventDefault();
    if (!activeTeacherProjectId) {
        alert("请先选择实训项目！");
        return;
    }
    const title = document.getElementById("new-task-title").value;
    const desc = document.getElementById("new-task-desc").value;
    const role = document.getElementById("new-task-role").value;
    const answer = document.getElementById("new-task-answer").value;
    const sort = parseInt(document.getElementById("new-task-sort").value) || 1;

    try {
        const parsed = JSON.parse(answer);
        if (!Array.isArray(parsed)) {
            throw new Error("标准答案必须是一个 JSON 数组形式");
        }
    } catch(err) {
        alert("标准分录答案的 JSON 格式有误，请核对！错误信息：" + err.message);
        return;
    }

    API.post(`/projects/${activeTeacherProjectId}/tasks`, {
        taskTitle: title,
        taskDesc: desc,
        targetRole: role,
        referenceAnswer: answer,
        sortOrder: sort
    })
    .then(res => {
        if (res.success) {
            alert("实训业务任务发布成功！");
            document.getElementById("createTaskForm").reset();
            loadTasksPanel(activeTeacherProjectId);
        } else {
            alert(res.message);
        }
    })
    .catch(err => alert("发布失败: " + err.message));
}

function deleteTeacherTask(taskId) {
    if (!confirm("确认要删除该实训业务任务吗？删除后关联的学生凭证数据可能会失效。")) return;
    API.request(`/projects/tasks/${taskId}`, { method: 'DELETE' })
        .then(res => {
            if (res.success) {
                alert("任务删除成功");
                loadTasksPanel(activeTeacherProjectId);
            } else {
                alert(res.message);
            }
        });
}
