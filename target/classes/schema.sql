DROP TABLE IF EXISTS collaboration_message;
DROP TABLE IF EXISTS collaboration_log;
DROP TABLE IF EXISTS voucher_entry;
DROP TABLE IF EXISTS financial_voucher;
DROP TABLE IF EXISTS business_task;
DROP TABLE IF EXISTS project_member;
DROP TABLE IF EXISTS finance_project;
DROP TABLE IF EXISTS learning_recommendation;
DROP TABLE IF EXISTS user_account;

CREATE TABLE user_account (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(64) UNIQUE NOT NULL,
    password VARCHAR(128) NOT NULL,
    user_role VARCHAR(20) NOT NULL,
    real_name VARCHAR(50) NOT NULL,
    create_time DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE finance_project (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_name VARCHAR(100) NOT NULL,
    project_desc VARCHAR(255),
    project_status VARCHAR(20) NOT NULL,
    creator_id INT NOT NULL,
    create_time DATETIME NOT NULL,
    FOREIGN KEY (creator_id) REFERENCES user_account(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE project_member (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    student_id INT NOT NULL,
    member_role VARCHAR(20) NOT NULL,
    join_time DATETIME NOT NULL,
    FOREIGN KEY (project_id) REFERENCES finance_project(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES user_account(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE business_task (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    task_title VARCHAR(120) NOT NULL,
    task_desc TEXT,
    target_role VARCHAR(20) NOT NULL,
    task_status VARCHAR(20) NOT NULL,
    reference_answer TEXT,
    sort_order INT,
    FOREIGN KEY (project_id) REFERENCES finance_project(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE financial_voucher (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    task_id INT NOT NULL,
    voucher_no VARCHAR(30) NOT NULL,
    summary VARCHAR(200),
    creator_id INT NOT NULL,
    cashier_id INT,
    manager_id INT,
    voucher_status VARCHAR(20) NOT NULL,
    score DECIMAL(5,2),
    feedback_note VARCHAR(255),
    create_time DATETIME NOT NULL,
    FOREIGN KEY (project_id) REFERENCES finance_project(id) ON DELETE CASCADE,
    FOREIGN KEY (task_id) REFERENCES business_task(id) ON DELETE CASCADE,
    FOREIGN KEY (creator_id) REFERENCES user_account(id),
    FOREIGN KEY (cashier_id) REFERENCES user_account(id),
    FOREIGN KEY (manager_id) REFERENCES user_account(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE voucher_entry (
    id INT AUTO_INCREMENT PRIMARY KEY,
    voucher_id INT NOT NULL,
    account_code VARCHAR(20) NOT NULL,
    account_name VARCHAR(100) NOT NULL,
    direction VARCHAR(10) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (voucher_id) REFERENCES financial_voucher(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE learning_recommendation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    module_name VARCHAR(100) NOT NULL,
    reason_desc VARCHAR(255) NOT NULL,
    priority_level INT NOT NULL,
    FOREIGN KEY (student_id) REFERENCES user_account(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE collaboration_message (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    sender_id INT NOT NULL,
    sender_name VARCHAR(50) NOT NULL,
    sender_role VARCHAR(20) NOT NULL,
    message_content TEXT NOT NULL,
    send_time DATETIME NOT NULL,
    FOREIGN KEY (project_id) REFERENCES finance_project(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES user_account(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE collaboration_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    operator_name VARCHAR(50) NOT NULL,
    operator_role VARCHAR(20) NOT NULL,
    action_desc VARCHAR(255) NOT NULL,
    log_time DATETIME NOT NULL,
    FOREIGN KEY (project_id) REFERENCES finance_project(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
