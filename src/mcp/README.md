# MCP Module - Model Context Protocol

This module implements a **Model Context Protocol (MCP)** server that acts as a bridge between AI assistants (like Cursor) and your HR Management REST API.

## 🚀 How It Works

The MCP server **calls your existing REST API endpoints** instead of accessing the database directly. This provides:

- ✅ **Single source of truth** - All business logic stays in your NestJS API
- ✅ **No database duplication** - MCP server is a thin wrapper
- ✅ **Easy to extend** - Add new tools by wrapping existing endpoints
- ✅ **Consistent validation** - Uses your existing DTOs and validators

```
┌─────────────┐
│   Cursor    │ "Show me all employees"
└──────┬──────┘
       │ stdio
       ▼
┌─────────────┐
│ MCP Server  │ Translates to HTTP request
└──────┬──────┘
       │ HTTP
       ▼
┌─────────────┐
│  NestJS API │ GET /employees
│  (port 3000)│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   MySQL DB  │
└─────────────┘
```

## 🛠️ Available Tools

### Employee Management

#### 1. getEmployees
Get all employees or filter by department/manager.

**Input:**
- `departmentId` (number, optional): Filter by department
- `managerId` (number, optional): Filter by manager

**Calls:** `GET /employees?departmentId=X&managerId=Y`

---

#### 2. getEmployeeById
Get detailed information about a specific employee.

**Input:**
- `id` (number, required): Employee ID

**Calls:** `GET /employees/:id`

---

#### 3. createEmployee
Create a new employee.

**Input:**
- `first_name` (string, optional)
- `last_name` (string, required)
- `email` (string, required)
- `phone_number` (string, optional)
- `hire_date` (string, required) - YYYY-MM-DD format
- `job_id` (number, required)
- `salary` (number, required)
- `manager_id` (number, optional)
- `department_id` (number, optional)

**Calls:** `POST /employees`

---

#### 4. updateEmployee
Update an existing employee.

**Input:**
- `id` (number, required): Employee ID
- Any fields from createEmployee (all optional)

**Calls:** `PATCH /employees/:id`

---

#### 5. deleteEmployee
Delete an employee by ID.

**Input:**
- `id` (number, required): Employee ID

**Calls:** `DELETE /employees/:id`

---

### Department Management

#### 6. getDepartments
Get all departments.

**Calls:** `GET /departments`

---

#### 7. getDepartmentById
Get a specific department by ID.

**Input:**
- `id` (number, required): Department ID

**Calls:** `GET /departments/:id`

---

### Job Management

#### 8. getJobs
Get all job titles and salary ranges.

**Calls:** `GET /jobs`

---

#### 9. getJobById
Get a specific job by ID.

**Input:**
- `id` (number, required): Job ID

**Calls:** `GET /jobs/:id`

---

## 📋 Setup

### 1. Build the MCP Server

```bash
npm run build
```

This creates `dist/mcp.server.js`.

### 2. Configure Cursor

Add to your Cursor's `mcp.json` (see `mcp.json.example`):

```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["C:\\Users\\YourUsername\\path\\to\\hr-management\\dist\\mcp.server.js"],
      "env": {
        "API_BASE_URL": "http://localhost:3000"
      }
    }
  }
}
```

**Important:**
- Use the **absolute path** to `dist/mcp.server.js`
- Ensure your NestJS API is running on port 3000
- Use `API_BASE_URL` env var to change the API endpoint

### 3. Start Your API

The MCP server needs your NestJS API to be running:

```bash
npm run start:dev
```

This starts the API on `http://localhost:3000`.

### 4. Restart Cursor

Completely close and reopen Cursor for the MCP configuration to take effect.

---

## 📝 Usage in Cursor

Once configured, you can interact with your HR API through natural language:

### Examples:

**Get all employees:**
```
"Show me all employees"
```

**Filter employees by department:**
```
"Get all employees in department 5"
```

**Get specific employee:**
```
"Show me employee with ID 100"
```

**Create a new employee:**
```
"Create a new employee named John Doe with email john.doe@company.com, 
hired on 2024-01-15, job ID 5, salary 75000, in department 3"
```

**Update an employee:**
```
"Update employee 105 to change their salary to 85000 and department to 4"
```

**Delete an employee:**
```
"Delete employee with ID 110"
```

**Get departments:**
```
"Show me all departments"
```

**Get jobs:**
```
"What job positions are available?"
```

---

## 🔧 Adding New Tools

To add a new tool (e.g., for Locations):

### Step 1: Define the tool in `src/mcp.server.ts`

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

### Step 2: Add the handler function

```typescript
async function handleGetLocations() {
  const data = await fetchAPI('/locations');
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}
```

### Step 3: Add to the switch statement

```typescript
case 'getLocations':
  result = await handleGetLocations();
  break;
```

### Step 4: Rebuild

```bash
npm run build:mcp
```

That's it! Your new tool is now available in Cursor.

---

## 🐛 Troubleshooting

### Issue: "Failed to fetch http://localhost:3000/..."

**Solutions:**
1. ✅ Ensure NestJS API is running: `npm run start:dev`
2. ✅ Check the API is accessible: `curl http://localhost:3000/employees`
3. ✅ Verify `API_BASE_URL` in `mcp.json` is correct

### Issue: "Loading tools..." never completes

**Solutions:**
1. ✅ Check the path in `mcp.json` is absolute and correct
2. ✅ Rebuild: `npm run build`
3. ✅ Completely restart Cursor

### Issue: Tools work but return errors

**Solutions:**
1. ✅ Check API logs for error details
2. ✅ Verify the endpoint works directly: `curl http://localhost:3000/employees`
3. ✅ Check that database is running: `docker ps`

### Issue: "API request failed (404)"

**Solutions:**
1. ✅ Verify the endpoint exists in your NestJS API
2. ✅ Check the URL being called in the MCP server logs
3. ✅ Ensure you're using the correct HTTP method (GET, POST, etc.)

---

## 🔒 Security Notes

- The MCP server runs **locally** on your machine
- It only calls your **local API** (no external requests)
- API credentials are managed by your NestJS app
- Consider adding authentication headers if needed

---

## 📚 Resources

- [MCP SDK Documentation](https://github.com/modelcontextprotocol/sdk)
- [Cursor MCP Setup](https://docs.cursor.com/mcp)
- [NestJS Documentation](https://docs.nestjs.com/)

---

## 🎉 Benefits of This Architecture

1. **Separation of Concerns**: MCP server doesn't need to know about database schemas
2. **Reusability**: Any tool that can call your API can use these endpoints
3. **Consistency**: Same validation and error handling as your API
4. **Scalability**: Easy to add new tools by wrapping new endpoints
5. **Testability**: Test your API independently of the MCP server
