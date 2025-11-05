-- Create MCP Users table
-- This table is separate from the existing HR database tables

CREATE TABLE IF NOT EXISTS mcp_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  role VARCHAR(50),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data (optional)
INSERT INTO mcp_users (name, email, role) VALUES
  ('Admin User', 'admin@hrmanagement.com', 'admin'),
  ('John Manager', 'john.manager@hrmanagement.com', 'manager'),
  ('Jane User', 'jane.user@hrmanagement.com', 'user')
ON DUPLICATE KEY UPDATE name=VALUES(name);

