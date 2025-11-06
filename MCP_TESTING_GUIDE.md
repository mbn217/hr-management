# MCP Testing Guide - Quick Start

## ✅ What We Just Did

Your MCP server has been **completely refactored** to call your REST API endpoints instead of accessing the database directly.

### Architecture

```
Cursor AI → MCP Server → HTTP → NestJS API → MySQL
```

**No more direct database access!** The MCP server is now a thin wrapper around your existing REST endpoints.

---

## 🚀 Testing Steps

### Step 1: Start MySQL (if not already running)

```bash
docker-compose up -d
```

Verify it's running:
```bash
docker ps
```

You should see `hr-mysql` container.

---

### Step 2: Start Your NestJS API

**CRITICAL:** The API must be running for MCP to work!

```bash
npm run start:dev
```

**Keep this terminal open!** You should see:
```
[Nest] 12345  - 11/06/2024, 9:00:00 AM     LOG [NestApplication] Nest application successfully started +3ms
```

**Test the API manually:**
```bash
curl http://localhost:3000/employees
```

If you get JSON back with employee data, you're good! ✅

---

### Step 3: Restart Cursor

**Completely close and reopen Cursor** (not just reload window).

This ensures Cursor picks up the updated MCP configuration.

---

### Step 4: Test MCP Tools

Ask Cursor these questions:

#### Test 1: Get All Employees
```
"Use the hr-management MCP server to get all employees"
```

**Expected:** Cursor calls `getEmployees` tool and shows employee list.

#### Test 2: Get Specific Employee
```
"Use hr-management to get employee with ID 100"
```

**Expected:** Cursor calls `getEmployeeById` tool with `{"id": 100}`.

#### Test 3: Filter by Department
```
"Show me all employees in department 5 using hr-management"
```

**Expected:** Cursor calls `getEmployees` with `{"departmentId": 5}`.

#### Test 4: Get Departments
```
"What departments are available? Use hr-management"
```

**Expected:** Cursor calls `getDepartments` tool.

#### Test 5: Get Jobs
```
"Show me all job titles using hr-management"
```

**Expected:** Cursor calls `getJobs` tool.

---

## 🎯 What Should Happen

When everything works:

1. **Cursor shows your tools:**
   - In Cursor, you should see "hr-management" server listed
   - 9 tools should be available

2. **Tools execute successfully:**
   - Cursor calls the tool
   - MCP server makes HTTP request to your API
   - API returns data from MySQL
   - Cursor displays the results

3. **API logs show requests:**
   - In your `npm run start:dev` terminal, you'll see:
   ```
   [Nest] GET /employees +1ms
   [Nest] GET /departments +2ms
   ```

---

## 🐛 Troubleshooting

### Issue: Cursor says "Loading tools..."

**Problem:** Can't start MCP server

**Debug:**
1. Check `mcp.server.js` exists:
   ```bash
   ls dist/mcp.server.js
   ```
2. If missing, rebuild:
   ```bash
   npm run build
   ```
3. Restart Cursor completely

---

### Issue: "Failed to fetch http://localhost:3000/..."

**Problem:** MCP can't reach your API

**Debug:**
1. Is API running? Check terminal with `npm run start:dev`
2. Test API manually:
   ```bash
   curl http://localhost:3000/employees
   ```
3. If curl fails, your API has an issue (check MySQL is running)

---

### Issue: API returns errors

**Problem:** API is reachable but returning errors

**Debug:**
1. Check API logs in `npm run start:dev` terminal
2. Ensure MySQL is running: `docker ps`
3. Check database connection:
   ```bash
   docker exec hr-mysql mysql -u root -proot -e "SHOW DATABASES;"
   ```

---

## 📊 Available MCP Tools

| Tool | What It Does | API Endpoint |
|------|--------------|--------------|
| **getEmployees** | Get all employees (filterable) | `GET /employees` |
| **getEmployeeById** | Get specific employee | `GET /employees/:id` |
| **createEmployee** | Create new employee | `POST /employees` |
| **updateEmployee** | Update existing employee | `PATCH /employees/:id` |
| **deleteEmployee** | Delete employee | `DELETE /employees/:id` |
| **getDepartments** | Get all departments | `GET /departments` |
| **getDepartmentById** | Get specific department | `GET /departments/:id` |
| **getJobs** | Get all jobs | `GET /jobs` |
| **getJobById** | Get specific job | `GET /jobs/:id` |

---

## 🔍 Debugging Tips

### See MCP Server Logs

The MCP server logs to stderr. To see them:

1. Check Cursor's developer console:
   - Help → Toggle Developer Tools
   - Look for MCP-related logs

2. Or manually test the server:
   ```bash
   node dist/mcp.server.js
   ```
   
   Then paste this JSON and hit Enter:
   ```json
   {"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}
   ```
   
   You should see the list of 9 tools.

### Test API Endpoints Directly

```bash
# Get all employees
curl http://localhost:3000/employees

# Get specific employee
curl http://localhost:3000/employees/100

# Get departments
curl http://localhost:3000/departments

# Get jobs
curl http://localhost:3000/jobs
```

If these work, your API is good and the issue is with MCP configuration.

---

## ✅ Success Checklist

When everything is working:

- ✅ MySQL container is running (`docker ps`)
- ✅ API is running without errors (`npm run start:dev`)
- ✅ API endpoints return data (`curl http://localhost:3000/employees`)
- ✅ `dist/mcp.server.js` file exists
- ✅ Cursor shows "hr-management" server
- ✅ Cursor lists 9 tools
- ✅ Asking Cursor about employees returns real data
- ✅ API logs show incoming requests when tools are used

---

## 🎉 Example Success

**You ask Cursor:**
```
"Use hr-management to show me all employees in department 5"
```

**What happens:**
1. Cursor calls MCP tool: `getEmployees` with `{"departmentId": 5}`
2. MCP server makes HTTP request: `GET http://localhost:3000/employees?departmentId=5`
3. API queries MySQL database
4. API returns JSON with employees
5. MCP server sends response to Cursor
6. Cursor displays the employees to you

**Your API logs show:**
```
[Nest] GET /employees?departmentId=5 +1ms
```

**Cursor shows you:**
```json
[
  {
    "employee_id": 100,
    "first_name": "Steven",
    "last_name": "King",
    "email": "steven.king@sqltutorial.org",
    "department_id": 5,
    ...
  }
]
```

🎉 **Success!**

---

## 📚 Next Steps

Once this is working:

1. ✅ Try all 9 tools
2. ✅ Test creating/updating/deleting employees
3. ✅ Add more tools for other endpoints (locations, countries, regions)
4. ✅ Customize tool descriptions for better AI understanding

---

**You're all set! Start with Step 1 and test each step. 🚀**

