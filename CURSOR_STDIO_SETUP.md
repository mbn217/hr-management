# Cursor MCP Setup - Stdio Version ✅

## 🎉 What Changed?

The MCP server has been **refactored from HTTP to stdio** (standard input/output), which is the **correct transport method** for Cursor and other AI assistants.

### Why stdio?

- ✅ **Standard MCP protocol** - Cursor expects stdio
- ✅ **More reliable** - Direct process communication
- ✅ **Better isolation** - MCP server runs independently
- ✅ **Simpler configuration** - No HTTP endpoints needed

---

## 🚀 Quick Setup for Cursor

### Step 1: Get Your Absolute Project Path

**Windows:**
```bash
cd /c/Users/YourUsername/path/to/hr-management
pwd
```

Copy the output (it will look like `/c/Users/YourUsername/.../hr-management`)

**Convert to Windows format:**
- `/c/Users/...` → `C:\\Users\\...`
- Replace all `/` with `\\`

**Example:**
- From: `/c/Users/MohamedNheri(US)/angular-projects/hr-management`
- To: `C:\\Users\\MohamedNheri(US)\\angular-projects\\hr-management`

### Step 2: Update Cursor's mcp.json

**Location:**
- **Windows:** `%USERPROFILE%\.cursor\mcp.json`
- **macOS/Linux:** `~/.cursor/mcp.json`

**Configuration:**

```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["C:\\Users\\YourUsername\\path\\to\\hr-management\\dist\\mcp.server.js"],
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

**Important:** Replace the path with YOUR absolute path!

### Step 3: Ensure Database Table Exists

```bash
docker exec -i hr-mysql mysql -u root -proot hr < database/create-mcp-users-table.sql
```

### Step 4: Build the Project

```bash
npm run build
```

This creates `dist/mcp.server.js` which Cursor will execute.

### Step 5: Restart Cursor

**Completely close and reopen Cursor** for the MCP configuration to take effect.

---

## ✅ Testing

Once Cursor is restarted, try asking:

```
"Use the hr-management MCP server to get all users"
```

Or:

```
"Create a new MCP user with name Bob Smith and email bob@test.com"
```

You should see Cursor calling the tools and getting responses! 🎉

---

## 🐛 Troubleshooting

### Issue: "Loading tools..." never completes

**Solutions:**
1. ✅ Check the path in `mcp.json` is **absolute** and correct
2. ✅ Use **Windows format** (`C:\\...`) not Git Bash format (`/c/...`)
3. ✅ Ensure `dist/mcp.server.js` exists: `ls dist/mcp.server.js`
4. ✅ Rebuild: `npm run build`
5. ✅ **Completely restart Cursor** (not just reload window)

### Issue: "Cannot find module" errors

**Solutions:**
1. ✅ Install dependencies: `npm install`
2. ✅ Rebuild: `npm run build`
3. ✅ Check Node.js version: `node --version` (should be v18+)

### Issue: Database connection errors

**Solutions:**
1. ✅ Start MySQL: `docker-compose up -d`
2. ✅ Check status: `docker ps` (should see `hr-mysql`)
3. ✅ Verify database: `docker exec hr-mysql mysql -u root -proot hr -e "SHOW TABLES;"`
4. ✅ Create MCP table if missing (see Step 3)

### Issue: Tools exist but return errors

**Solutions:**
1. ✅ Check the `mcp_users` table exists:
   ```bash
   docker exec hr-mysql mysql -u root -proot hr -e "DESCRIBE mcp_users;"
   ```
2. ✅ Verify sample data:
   ```bash
   docker exec hr-mysql mysql -u root -proot hr -e "SELECT * FROM mcp_users;"
   ```
3. ✅ Check environment variables in `mcp.json` match your setup

---

## 📝 Available Tools

| Tool | Description | Input |
|------|-------------|-------|
| `getUsers` | Get all MCP users | None |
| `createUser` | Create a new user | name, email, role (optional) |
| `getUserById` | Get specific user | id |
| `deleteUser` | Delete a user | id |

---

## 🔧 Development Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Build main app + MCP server |
| `npm run build:mcp` | Build only MCP server |
| `npm run start:dev` | Start NestJS API (port 3000) |
| `npm run start:mcp` | Manually test MCP server (stdio) |

---

## 📚 Architecture

```
┌─────────────────────────────────────────┐
│         Cursor AI Assistant             │
│                                         │
│   "Show me all MCP users"               │
└────────────────┬────────────────────────┘
                 │
                 │ stdio (stdin/stdout)
                 │
┌────────────────▼────────────────────────┐
│      src/mcp.server.ts                  │
│   (Standalone MCP Server)               │
│                                         │
│   - Handles JSON-RPC requests           │
│   - Validates with Zod schemas          │
│   - Executes tool logic                 │
└────────────────┬────────────────────────┘
                 │
                 │ TypeORM
                 │
┌────────────────▼────────────────────────┐
│        MySQL Database (Docker)          │
│                                         │
│   - mcp_users table                     │
│   - employees, departments, etc.        │
└─────────────────────────────────────────┘
```

**Key Points:**
- 🔹 **MCP server is INDEPENDENT** from the NestJS API
- 🔹 **Both can run simultaneously** (API on port 3000, MCP via stdio)
- 🔹 **MCP uses TypeORM directly** (not through NestJS)
- 🔹 **Cursor spawns MCP as a child process**

---

## 🎯 Next Steps

1. ✅ Verify setup works with test query
2. 🔧 Try creating, reading, and deleting users
3. 🚀 Extend with more tools (e.g., employees, departments)
4. 📊 Add more complex queries (filtering, sorting, etc.)

---

## 📖 Documentation

- [MCP_SETUP_GUIDE.md](./MCP_SETUP_GUIDE.md) - Detailed setup
- [src/mcp/README.md](./src/mcp/README.md) - MCP module docs
- [README.md](./README.md) - Main project docs

---

## 🎉 Success Indicator

When everything is working, Cursor will:
1. Show "hr-management" in the MCP servers list
2. List the 4 available tools (getUsers, createUser, etc.)
3. Execute tools when you ask in natural language
4. Return formatted JSON responses

**You'll see output like:**

```json
{
  "success": true,
  "count": 3,
  "users": [
    {
      "id": 1,
      "name": "Admin User",
      "email": "admin@hrmanagement.com",
      "role": "admin"
    }
  ]
}
```

---

**Happy AI-assisted development! 🤖✨**

