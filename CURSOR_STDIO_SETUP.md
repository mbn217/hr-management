# Cursor MCP Setup - API Proxy Mode ✅

## 🎉 What Is This?

The MCP server acts as a **bridge** between Cursor AI and your HR Management REST API. Instead of accessing the database directly, it makes HTTP requests to your NestJS API endpoints.

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         Cursor AI Assistant             │
│   "Show me all employees"               │
└────────────────┬────────────────────────┘
                 │
                 │ stdio (stdin/stdout)
                 │
┌────────────────▼────────────────────────┐
│      MCP Server (mcp.server.js)         │
│   Translates AI requests to HTTP       │
└────────────────┬────────────────────────┘
                 │
                 │ HTTP Requests
                 │ (fetch API)
┌────────────────▼────────────────────────┐
│      NestJS API (port 3000)             │
│   - Validation (class-validator)        │
│   - Business Logic                      │
│   - Error Handling                      │
└────────────────┬────────────────────────┘
                 │
                 │ TypeORM
                 │
┌────────────────▼────────────────────────┐
│        MySQL Database (Docker)          │
│   - employees, departments, jobs, etc.  │
└─────────────────────────────────────────┘
```

**Key Points:**
- 🔹 MCP server **does NOT connect to database**
- 🔹 All business logic stays in your NestJS API
- 🔹 MCP server is a **thin HTTP wrapper**
- 🔹 Easy to extend with new tools

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Build the Project

```bash
npm run build
```

### Step 2: Start Your API

**IMPORTANT:** The API must be running for MCP to work!

```bash
npm run start:dev
```

Keep this terminal open. The API needs to run on `http://localhost:3000`.

### Step 3: Configure Cursor

Copy the configuration from `mcp.json.example` to your Cursor config:

**Windows:** `%USERPROFILE%\.cursor\mcp.json`

```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["C:\\Users\\MohamedNheri(US)\\angular-projects\\hr-management\\dist\\mcp.server.js"],
      "env": {
        "API_BASE_URL": "http://localhost:3000"
      }
    }
  }
}
```

### Step 4: Restart Cursor & Test

1. **Completely restart Cursor**
2. Ask: `"Use hr-management to get all employees"`
3. Watch Cursor call your API! 🎉

---

## 📋 Available Tools (9)

### Employee Management
| Tool | API Endpoint | Description |
|------|--------------|-------------|
| `getEmployees` | `GET /employees` | Get all employees (filterable) |
| `getEmployeeById` | `GET /employees/:id` | Get specific employee |
| `createEmployee` | `POST /employees` | Create new employee |
| `updateEmployee` | `PATCH /employees/:id` | Update employee |
| `deleteEmployee` | `DELETE /employees/:id` | Delete employee |

### Department Management
| Tool | API Endpoint | Description |
|------|--------------|-------------|
| `getDepartments` | `GET /departments` | Get all departments |
| `getDepartmentById` | `GET /departments/:id` | Get specific department |

### Job Management
| Tool | API Endpoint | Description |
|------|--------------|-------------|
| `getJobs` | `GET /jobs` | Get all jobs |
| `getJobById` | `GET /jobs/:id` | Get specific job |

---

## 💬 Example Queries

### Get All Employees
```
"Show me all employees from HR management"
```
→ MCP calls: `GET /employees`

### Filter by Department
```
"Get employees in department 5"
```
→ MCP calls: `GET /employees?departmentId=5`

### Get Specific Employee
```
"Show me employee 100"
```
→ MCP calls: `GET /employees/100`

### Create Employee
```
"Create a new employee: Sarah Johnson, email sarah.j@company.com, 
hired 2024-01-15, job 5, salary 75000, department 3"
```
→ MCP calls: `POST /employees` with JSON body

### Update Employee
```
"Update employee 105's salary to 85000"
```
→ MCP calls: `PATCH /employees/105` with `{"salary": 85000}`

### Get All Departments
```
"What departments exist?"
```
→ MCP calls: `GET /departments`

---

## 🐛 Troubleshooting

### ❌ "Failed to fetch http://localhost:3000/..."

**Problem:** MCP server can't reach your API

**Fix:**
1. ✅ Start your API: `npm run start:dev`
2. ✅ Test manually: `curl http://localhost:3000/employees`
3. ✅ Check API is on port 3000 (not 3001, etc.)
4. ✅ Ensure no firewall blocking localhost

### ❌ "Loading tools..." forever

**Problem:** Cursor can't start MCP server

**Fix:**
1. ✅ Use **absolute path** in `mcp.json`
2. ✅ Use Windows format: `C:\\Users\\...` (double backslashes)
3. ✅ Verify file exists: `ls dist/mcp.server.js`
4. ✅ Rebuild: `npm run build`
5. ✅ **Completely restart Cursor**

### ❌ "Cannot find module"

**Fix:**
1. ✅ `npm install`
2. ✅ `npm run build`
3. ✅ Check Node version: `node --version` (need v18+)

### ❌ API returns errors

**Problem:** MCP works, but API has issues

**Fix:**
1. ✅ Check API logs in `npm run start:dev` terminal
2. ✅ Ensure Docker MySQL is running: `docker ps`
3. ✅ Start database: `docker-compose up -d`
4. ✅ Check `.env` file has correct DB credentials

---

## ✅ Success Indicators

When everything works:

1. ✅ `docker ps` shows `hr-mysql` running
2. ✅ `npm run start:dev` runs without errors
3. ✅ `curl http://localhost:3000/employees` returns JSON
4. ✅ Cursor shows "hr-management" with 9 tools
5. ✅ Asking Cursor returns real employee data

---

## 🔧 Development Workflow

**Typical daily workflow:**

1. **Start database:**
   ```bash
   docker-compose up -d
   ```

2. **Start API:**
   ```bash
   npm run start:dev
   ```

3. **Use Cursor!** The MCP server starts automatically when Cursor needs it.

**Note:** You don't manually start `mcp.server.js` - Cursor spawns it as needed.

---

## 🚀 Extending with New Tools

Want to add more endpoints? Super easy!

**Example: Add a `getLocations` tool**

1. **Edit `src/mcp.server.ts`** - Add tool definition:
```typescript
{
  name: 'getLocations',
  description: 'Get all office locations',
  inputSchema: {
    type: 'object',
    properties: {},
  },
}
```

2. **Add handler:**
```typescript
async function handleGetLocations() {
  const data = await fetchAPI('/locations');
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}
```

3. **Add to switch:**
```typescript
case 'getLocations':
  result = await handleGetLocations();
  break;
```

4. **Rebuild & restart Cursor:**
```bash
npm run build:mcp
```

Done! New tool available in Cursor.

---

## 🎯 Why This Architecture?

### ✅ Advantages

1. **Single Source of Truth**
   - All validation in your NestJS DTOs
   - No duplicate business logic

2. **Easy to Maintain**
   - Change API → MCP automatically uses new logic
   - No schema synchronization needed

3. **Scalable**
   - Add new tools by wrapping endpoints
   - No database connection limits

4. **Consistent**
   - Same error handling everywhere
   - Same authorization rules apply

5. **Testable**
   - Test API independently
   - Mock HTTP requests for MCP tests

### ❌ Previous Issues (Direct DB Access)

- ❌ Duplicate entity definitions
- ❌ Duplicate validation logic
- ❌ Extra database connections
- ❌ Schema sync between MCP and API
- ❌ Harder to maintain

---

## 📚 Documentation

- **[MCP_SETUP_GUIDE.md](./MCP_SETUP_GUIDE.md)** - Detailed setup & examples
- **[src/mcp/README.md](./src/mcp/README.md)** - Technical docs & tool specs
- **[README.md](./README.md)** - Main project documentation

---

## 🎉 You're Ready!

Your MCP server is now configured to proxy requests to your NestJS API. This gives Cursor AI full access to your HR Management system through natural language!

**Test it now:**
```
"Show me all employees who work in department 5"
```

**Happy AI-assisted development! 🤖✨**
