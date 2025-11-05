# MCP (Model Context Protocol) Server

This is a minimal MCP server implementation for the HR Management API using Context7 MCP Nest integration.

## Overview

The MCP server exposes AI-accessible tools for the Users module, allowing AI assistants to interact with the user database through the Model Context Protocol.

## Architecture

```
src/mcp/
├── mcp.module.ts           # MCP module registration
├── mcp.controller.ts       # HTTP transport endpoints
├── mcp.service.ts          # MCP server implementation
├── entities/
│   └── user.entity.ts      # User entity for MCP
├── dto/
│   └── create-user.dto.ts  # User creation DTO
├── services/
│   └── users.service.ts    # User business logic
└── tools/
    └── users.tools.ts      # Tool definitions
```

## Available Tools

### 1. getUsers
Retrieve all users from the database.

**Input:** None

**Output:** List of all users

**Example:**
```json
{
  "method": "tools/call",
  "params": {
    "name": "getUsers",
    "arguments": {}
  }
}
```

### 2. createUser
Create a new user in the database.

**Input:**
- `name` (string, required): User full name (2-100 characters)
- `email` (string, required): User email address (must be unique)
- `role` (string, optional): User role (e.g., admin, user, manager)

**Output:** Created user object

**Example:**
```json
{
  "method": "tools/call",
  "params": {
    "name": "createUser",
    "arguments": {
      "name": "John Doe",
      "email": "john@example.com",
      "role": "admin"
    }
  }
}
```

### 3. getUserById
Get a specific user by their ID.

**Input:**
- `id` (number, required): User ID

**Output:** User object

**Example:**
```json
{
  "method": "tools/call",
  "params": {
    "name": "getUserById",
    "arguments": {
      "id": 1
    }
  }
}
```

### 4. deleteUser
Delete a user by their ID.

**Input:**
- `id` (number, required): User ID to delete

**Output:** Success message

**Example:**
```json
{
  "method": "tools/call",
  "params": {
    "name": "deleteUser",
    "arguments": {
      "id": 1
    }
  }
}
```

## Endpoints

### GET /mcp
Get MCP server information

```bash
curl http://localhost:3000/mcp
```

### POST /mcp
Main MCP endpoint for tool execution

```bash
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/list"
  }'
```

### POST /mcp/tools/list
List all available tools

```bash
curl -X POST http://localhost:3000/mcp/tools/list \
  -H "Content-Type: application/json"
```

### POST /mcp/tools/call
Execute a specific tool

```bash
curl -X POST http://localhost:3000/mcp/tools/call \
  -H "Content-Type: application/json" \
  -d '{
    "name": "getUsers",
    "arguments": {}
  }'
```

## Configuration

The MCP server is configured in `mcp.json` at the project root:

```json
{
  "context7": {
    "url": "http://localhost:3000/mcp",
    "headers": {
      "CONTEXT7_API_KEY": "ctx7sk-6b6f8b84-808a-451e-a35d-56541cf1b21a"
    }
  }
}
```

## Database Setup

The MCP Users module uses a separate table `mcp_users` to avoid conflicts with existing employee data.

To create the table, run this SQL:

```sql
CREATE TABLE IF NOT EXISTS mcp_users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  role VARCHAR(50),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

Or use TypeORM synchronize for this specific entity (development only).

## Testing the MCP Server

### 1. List all tools
```bash
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{"method": "tools/list", "params": {}}'
```

### 2. Create a user
```bash
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "createUser",
      "arguments": {
        "name": "Alice Smith",
        "email": "alice@example.com",
        "role": "admin"
      }
    }
  }'
```

### 3. Get all users
```bash
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "getUsers",
      "arguments": {}
    }
  }'
```

### 4. Get user by ID
```bash
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "getUserById",
      "arguments": {"id": 1}
    }
  }'
```

### 5. Delete a user
```bash
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "deleteUser",
      "arguments": {"id": 1}
    }
  }'
```

## Integration with AI Assistants

AI assistants can use the MCP protocol to interact with the HR Management API:

1. **Discovery**: AI discovers available tools via `tools/list`
2. **Execution**: AI calls tools via `tools/call` with appropriate arguments
3. **Response**: MCP server returns structured JSON responses

## Security Considerations

**For Production:**
1. Add authentication middleware to MCP endpoints
2. Implement API key validation (currently just a placeholder)
3. Add rate limiting
4. Use HTTPS transport
5. Add request logging and monitoring

## Transport

This implementation uses HTTP as the transport method, making it easy to:
- Test with curl or Postman
- Integrate with web-based AI assistants
- Deploy behind load balancers
- Monitor with standard HTTP tools

## Future Enhancements

- [ ] Add WebSocket transport support
- [ ] Implement tool result streaming
- [ ] Add more tools for other modules (employees, departments)
- [ ] Add authentication and authorization
- [ ] Implement tool execution history/logging
- [ ] Add OpenAPI/Swagger documentation
- [ ] Create MCP client examples

