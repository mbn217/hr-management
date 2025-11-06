# MCP Module - Model Context Protocol

This module implements a **Model Context Protocol (MCP)** server for AI assistants like Cursor to interact with the HR Management database.

## 🚀 Transport: STDIO

The MCP server uses **stdin/stdout** communication, which is the standard way Cursor and other AI assistants interact with MCP servers.

## 📦 Features

- **Users Module**: Full CRUD operations for managing MCP users
- **Standalone Server**: Runs independently via stdio transport
- **Type-Safe**: Built with TypeScript and Zod validation
- **Database Integration**: Uses TypeORM with MySQL

## 🛠️ Available Tools

### 1. getUsers
Retrieve all users from the database.

**Input:** None

**Output:** List of all users with details (id, name, email, role, timestamps)

### 2. createUser
Create a new user in the database.

**Input:**
- `name` (string, required): User full name (2-100 characters)
- `email` (string, required): User email address (must be unique)
- `role` (string, optional): User role (e.g., admin, user, manager)

**Output:** Created user object

### 3. getUserById
Get a specific user by their ID.

**Input:**
- `id` (number, required): User ID

**Output:** User object

### 4. deleteUser
Delete a user by their ID.

**Input:**
- `id` (number, required): User ID to delete

**Output:** Success confirmation message

## 📋 Setup

### 1. Create the Database Table

The MCP users are stored in a separate table `mcp_users`. Run the SQL script:

```bash
docker exec -i hr-mysql mysql -u root -proot hr < database/create-mcp-users-table.sql
```

### 2. Build the MCP Server

```bash
npm run build:mcp
# or
npm run build  # builds both main app and MCP server
```

### 3. Configure Cursor

Add this to your Cursor's `mcp.json` (usually at `~/.cursor/mcp.json` or in your workspace):

```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["dist/mcp.server.js"],
      "env": {
        "DB_HOST": "localhost",
        "DB_PORT": "3306",
        "DB_USERNAME": "root",
        "DB_PASSWORD": "root",
        "DB_DATABASE": "hr"
      }
    }
  }
}
```

**Important:** Make sure to use the **absolute path** to `dist/mcp.server.js` in your production setup!

### 4. Test the MCP Server (Optional)

You can test the server manually (not recommended for regular use):

```bash
npm run start:mcp
```

This will start the server and wait for stdin input in JSON-RPC 2.0 format.

## 🗂️ Project Structure

```
src/mcp/
├── entities/
│   └── user.entity.ts         # User entity for mcp_users table
├── dto/
│   └── create-user.dto.ts     # DTO for creating users
├── services/
│   └── users.service.ts       # Business logic for users
└── README.md                  # This file

src/
└── mcp.server.ts              # Standalone MCP server entry point

database/
└── create-mcp-users-table.sql # SQL script to create mcp_users table

mcp.json                       # MCP configuration example
tsconfig.mcp.json              # TypeScript config for MCP server
```

## 📝 Usage in Cursor

Once configured, you can ask Cursor AI:

- "Show me all users from the MCP database"
- "Create a new user with name John Doe and email john@example.com"
- "Get user with ID 3"
- "Delete user with ID 5"

Cursor will automatically call the appropriate MCP tools!

## 🔒 Security Notes

- **Never commit** your actual database credentials
- Use environment variables for sensitive data
- Consider using `.env` files (ignored by git)
- In production, use proper authentication and authorization

## 🧪 Testing

```bash
# Build and verify
npm run build:mcp

# Check the compiled output
ls -la dist/mcp.server.js
```

## 🐛 Troubleshooting

### "Cannot find module" errors
- Run `npm install` to ensure all dependencies are installed
- Rebuild with `npm run build:mcp`

### "Connection refused" errors
- Ensure MySQL is running: `docker ps`
- Check `.env` file has correct DB credentials
- Verify the database exists: `docker exec hr-mysql mysql -u root -proot -e "SHOW DATABASES;"`

### Cursor shows "Loading tools..."
- Check that the path to `mcp.server.js` in `mcp.json` is absolute
- Ensure the build was successful
- Restart Cursor after updating `mcp.json`

### Tools not appearing
- Verify the build output: `cat dist/mcp.server.js | grep "tools"`
- Check Cursor's logs for any error messages
- Ensure the `mcp_users` table exists in the database

## 📚 Resources

- [MCP SDK Documentation](https://github.com/modelcontextprotocol/sdk)
- [Context7 MCP Nest](https://github.com/rekog-labs/mcp-nest)
- [TypeORM Documentation](https://typeorm.io/)
