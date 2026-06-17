package com.tianze.finance.controller;

import com.tianze.finance.dto.ApiResponse;
import com.tianze.finance.dto.AssignRoleRequest;
import com.tianze.finance.entity.FinanceProject;
import com.tianze.finance.entity.ProjectMember;
import com.tianze.finance.service.PracticalTrainingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final PracticalTrainingService practicalTrainingService;

    @Autowired
    public ProjectController(PracticalTrainingService practicalTrainingService) {
        this.practicalTrainingService = practicalTrainingService;
    }

    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<ApiResponse<List<FinanceProject>>> getProjectsForTeacher(@PathVariable Integer teacherId) {
        List<FinanceProject> projects = practicalTrainingService.getProjectsForTeacher(teacherId);
        return ResponseEntity.ok(ApiResponse.success(projects));
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<FinanceProject>>> getProjectsForStudent(@PathVariable Integer studentId) {
        List<FinanceProject> projects = practicalTrainingService.getProjectsForStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success(projects));
    }

    @GetMapping("/{projectId}")
    public ResponseEntity<ApiResponse<FinanceProject>> getProjectById(@PathVariable Integer projectId) {
        return practicalTrainingService.getProjectById(projectId)
                .map(project -> ResponseEntity.ok(ApiResponse.success(project)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<ApiResponse<FinanceProject>> createProject(@RequestBody Map<String, Object> body) {
        String name = (String) body.get("projectName");
        String desc = (String) body.get("projectDesc");
        Integer teacherId = (Integer) body.get("teacherId");
        if (name == null || name.trim().isEmpty() || teacherId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.fail("项目名称和教师ID不能为空"));
        }
        FinanceProject created = practicalTrainingService.createProject(name, desc, teacherId);
        return ResponseEntity.ok(ApiResponse.success("实训项目创建成功", created));
    }

    @PostMapping("/{projectId}/start")
    public ResponseEntity<ApiResponse<FinanceProject>> startProject(@PathVariable Integer projectId) {
        FinanceProject started = practicalTrainingService.startProject(projectId);
        return ResponseEntity.ok(ApiResponse.success("实训开始", started));
    }

    @PostMapping("/{projectId}/complete")
    public ResponseEntity<ApiResponse<FinanceProject>> completeProject(@PathVariable Integer projectId) {
        FinanceProject completed = practicalTrainingService.completeProject(projectId);
        return ResponseEntity.ok(ApiResponse.success("实训结课", completed));
    }

    @GetMapping("/{projectId}/members")
    public ResponseEntity<ApiResponse<List<ProjectMember>>> getProjectMembers(@PathVariable Integer projectId) {
        List<ProjectMember> members = practicalTrainingService.getProjectMembers(projectId);
        return ResponseEntity.ok(ApiResponse.success(members));
    }

    @PostMapping("/{projectId}/assign")
    public ResponseEntity<ApiResponse<ProjectMember>> assignRole(
            @PathVariable Integer projectId,
            @Valid @RequestBody AssignRoleRequest request) {
        ProjectMember assigned = practicalTrainingService.assignMemberRole(
                projectId,
                request.getStudentId(),
                request.getMemberRole()
        );
        return ResponseEntity.ok(ApiResponse.success("岗位分配成功", assigned));
    }

    @PostMapping("/{projectId}/tasks")
    public ResponseEntity<ApiResponse<com.tianze.finance.entity.BusinessTask>> createTask(
            @PathVariable Integer projectId,
            @RequestBody Map<String, Object> body) {
        String title = (String) body.get("taskTitle");
        String desc = (String) body.get("taskDesc");
        String role = (String) body.get("targetRole");
        String answerJson = (String) body.get("referenceAnswer");
        Integer sortOrder = (Integer) body.get("sortOrder");
        
        if (title == null || title.trim().isEmpty() || role == null) {
            return ResponseEntity.badRequest().body(ApiResponse.fail("任务标题和指派岗位不能为空"));
        }
        
        com.tianze.finance.entity.BusinessTask task = practicalTrainingService.createTask(projectId, title, desc, role, answerJson, sortOrder);
        return ResponseEntity.ok(ApiResponse.success("新建业务任务成功", task));
    }

    @DeleteMapping("/tasks/{taskId}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable Integer taskId) {
        practicalTrainingService.deleteTask(taskId);
        return ResponseEntity.ok(ApiResponse.success("任务删除成功", null));
    }
}
