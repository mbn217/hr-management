# MCP Server Setup Guide - API Proxy Mode

This guide will help you set up the Model Context Protocol (MCP) server that acts as a bridge between Cursor AI and your HR Management REST API.

## 🎯 Architecture

The MCP server **calls your existing REST API endpoints**, providing AI assistants with natural language access to your data:

```
Cursor AI → MCP Server (stdio) → HTTP Requests → NestJS API (port 3000) → MySQL DB
```

**Benefits:**
- ✅ No duplicate database connections
- ✅ Single source of truth for business logic
- ✅ Uses existing validation and error handling
- ✅ Easy to extend with new endpoints

---

## 🚀 Quick Start

### Step 1: Build the Project

```bash
npm run build
```

This builds both the NestJS API and the MCP server.

### Step 2: Start Your API

The MCP server needs your API to be running:

```bash
npm run start:dev
```

This starts the API on `http://localhost:3000`.

**Keep this running!** The MCP server will make HTTP requests to it.

### Step 3: Configure Cursor

1. Open/create your Cursor `mcp.json` file:
   - **Windows:** `%USERPROFILE%\.cursor\mcp.json`
   - **macOS/Linux:** `~/.cursor/mcp.json`

2. Copy the configuration from `mcp.json.example` (already has your correct path!)

#### Windows:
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

#### macOS/Linux:
```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["/absolute/path/to/hr-management/dist/mcp.server.js"],
      "env": {
        "API_BASE_URL": "http://localhost:3000"
      }
    }
  }
}
```

### Step 4: Restart Cursor

**Completely close and reopen Cursor** (not just reload window).

### Step 5: Test It!

Ask Cursor:
```
"Use the hr-management MCP server to get all employees"
```

You should see Cursor call the `getEmployees` tool, which makes an HTTP request to `GET http://localhost:3000/employees` and returns the data! 🎉

---

## 🛠️ Available Tools (9 Total)

### Employee Management (5 tools)
- **getEmployees** - Get all employees (with optional filters)
- **getEmployeeById** - Get specific employee by ID
- **createEmployee** - Create a new employee
- **updateEmployee** - Update an existing employee
- **deleteEmployee** - Delete an employee

### Department Management (2 tools)
- **getDepartments** - Get all departments
- **getDepartmentById** - Get specific department by ID

### Job Management (2 tools)
- **getJobs** - Get all job titles and salary ranges
- **getJobById** - Get specific job by ID

---

## 📝 Example Usage in Cursor

### Get All Employees
```
"Show me all employees"
```
→ Calls: `GET /employees`

### Filter Employees by Department
```
"Get all employees in department 5"
```
→ Calls: `GET /employees?departmentId=5`

### Get Specific Employee
```
"Show me details for employee ID 100"
```
→ Calls: `GET /employees/100`

### Create New Employee
```
"Create a new employee: first name Sarah, last name Johnson, 
email sarah.johnson@company.com, hired on 2024-01-15, 
job ID 5, salary 75000, department 3"
```
→ Calls: `POST /employees` with JSON body

### Update Employee
```
"Update employee 105 to increase salary to 85000"
```
→ Calls: `PATCH /employees/105` with `{ "salary": 85000 }`

### Delete Employee
```
"Delete employee with ID 110"
```
→ Calls: `DELETE /employees/110`

### Get Departments
```
"Show me all departments"
```
→ Calls: `GET /departments`

### Get Jobs
```
"What job positions are available?"
```
→ Calls: `GET /jobs`

---

## 🔧 Configuration

### Environment Variables in mcp.json

```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["path/to/dist/mcp.server.js"],
      "env": {
        "API_BASE_URL": "http://localhost:3000"
      }
    }
  }
}
```

**Environment Variables:**
- `API_BASE_URL` (required): The base URL of your NestJS API
  - Default: `http://localhost:3000`
  - Change if your API runs on a different port

---

## 🐛 Troubleshooting

### Issue: "Failed to fetch http://localhost:3000/..."

**This means the MCP server can't reach your API.**

**Solutions:**
1. ✅ Ensure your NestJS API is running:
   ```bash
   npm run start:dev
   ```
2. ✅ Verify the API is accessible:
   ```bash
   curl http://localhost:3000/employees
   ```
3. ✅ Check that `API_BASE_URL` in `mcp.json` is correct
4. ✅ Ensure no firewall is blocking localhost connections

### Issue: "Loading tools..." forever

**This means Cursor can't start the MCP server.**

**Solutions:**
1. ✅ Ensure you used the **absolute path** to `dist/mcp.server.js` in `mcp.json`
2. ✅ On Windows, use double backslashes: `C:\\Users\\...`
3. ✅ Rebuild the project: `npm run build`
4. ✅ Verify the file exists: `ls dist/mcp.server.js`
5. ✅ Completely restart Cursor

### Issue: "Cannot find module" error

**Solutions:**
1. ✅ Install dependencies: `npm install`
2. ✅ Rebuild: `npm run build`
3. ✅ Check Node.js version: `node --version` (should be v18+)

### Issue: Tools work but return API errors

**This means the MCP server is working, but the API has issues.**

**Solutions:**
1. ✅ Check API logs in the terminal where `npm run start:dev` is running
2. ✅ Test the endpoint directly:
   ```bash
   curl http://localhost:3000/employees
   ```
3. ✅ Ensure MySQL database is running:
   ```bash
   docker ps
   ```
4. ✅ Check that Docker container is healthy:
   ```bash
   docker-compose up -d
   ```

### Issue: Database connection errors in API

**Solutions:**
1. ✅ Start MySQL: `docker-compose up -d`
2. ✅ Check status: `docker ps` (should see `hr-mysql`)
3. ✅ Verify database exists:
   ```bash
   docker exec hr-mysql mysql -u root -proot -e "SHOW DATABASES;"
   ```
4. ✅ Check `.env` file has correct credentials

---

## 🎯 Workflow

**Typical development workflow:**

1. Start Docker (MySQL):
   ```bash
   docker-compose up -d
   ```

2. Start NestJS API:
   ```bash
   npm run start:dev
   ```

3. Use Cursor to interact with your API through MCP tools!

**Note:** You don't manually start the MCP server - Cursor starts it automatically when needed.

---

## 🚀 Adding New Tools

Want to expose more endpoints? It's easy!

### Example: Adding a "getLocations" tool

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

2. **Add handler function:**
```typescript
async function handleGetLocations() {
  const data = await fetchAPI('/locations');
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}
```

3. **Add to switch statement:**
```typescript
case 'getLocations':
  result = await handleGetLocations();
  break;
```

4. **Rebuild:**
```bash
npm run build:mcp
```

5. **Restart Cursor** - Your new tool is now available!

---

## 📊 Tool → API Endpoint Mapping

| MCP Tool | HTTP Method | API Endpoint | Description |
|----------|-------------|--------------|-------------|
| getEmployees | GET | `/employees` | List all employees |
| getEmployeeById | GET | `/employees/:id` | Get specific employee |
| createEmployee | POST | `/employees` | Create new employee |
| updateEmployee | PATCH | `/employees/:id` | Update employee |
| deleteEmployee | DELETE | `/employees/:id` | Delete employee |
| getDepartments | GET | `/departments` | List all departments |
| getDepartmentById | GET | `/departments/:id` | Get specific department |
| getJobs | GET | `/jobs` | List all jobs |
| getJobById | GET | `/jobs/:id` | Get specific job |

---

## 🔐 Security Notes

- The MCP server runs **locally** on your machine
- It only calls your **local API** (no external requests)
- All API validation and authorization rules apply
- Consider adding API authentication headers if needed

---

## 📚 Resources

- [MCP Documentation](https://modelcontextprotocol.io/)
- [Cursor MCP Setup](https://docs.cursor.com/mcp)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Project README](./README.md)
- [MCP Module Docs](./src/mcp/README.md)

---

## ✅ Success Checklist

When everything is working correctly:

- ✅ `docker ps` shows `hr-mysql` container running
- ✅ `npm run start:dev` shows API running without errors
- ✅ `curl http://localhost:3000/employees` returns employee data
- ✅ `dist/mcp.server.js` file exists
- ✅ Cursor shows "hr-management" server with 9 tools
- ✅ Asking Cursor about employees returns real data

---

**Happy AI-assisted HR management! 🤖✨**
