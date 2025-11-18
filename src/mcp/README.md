# MCP Module - Model Context Protocol (using @rekog/mcp-nest)

This module implements a **Model Context Protocol (MCP)** server using the official `@rekog/mcp-nest` package, which provides a clean, NestJS-native way to expose tools to AI assistants like Cursor.

## 🚀 Architecture

The MCP server is built using `@rekog/mcp-nest` and integrates seamlessly into the NestJS application:

```
Cursor AI → MCP Server (stdio) → Tool Classes → HTTP → NestJS API → MySQL
```

**Benefits:**
- ✅ **NestJS-native** - Uses decorators and dependency injection
- ✅ **Type-safe** - Zod schemas for parameter validation  
- ✅ **Clean code** - Tools are simple injectable classes
- ✅ **Easy to extend** - Just add `@Tool()` decorators
- ✅ **API proxy** - Tools call your existing REST endpoints

---

## 📦 Tools Structure

Tools are organized by domain:

```
src/mcp/tools/
├── employees.tool.ts    # 5 employee-related tools
├── departments.tool.ts  # 2 department tools
└── jobs.tool.ts         # 2 job tools
```

Each tool class:
- Uses `@Injectable()` decorator (standard NestJS)
- Methods decorated with `@Tool()` become MCP tools
- Parameters validated with Zod schemas
- Makes HTTP requests to your API

---

## 🛠️ Available Tools (9 Total)

### Employee Management (5 tools)

#### 1. getEmployees
Get all employees or filter by department/manager.

```typescript
@Tool({
  name: 'getEmployees',
  description: 'Get all employees from the HR database...',
  parameters: z.object({
    departmentId: z.number().optional(),
    managerId: z.number().optional(),
  }),
})
```

**Calls:** `GET /employees?departmentId=X&managerId=Y`

---

#### 2. getEmployeeById
Get specific employee by ID.

**Calls:** `GET /employees/:id`

---

#### 3. createEmployee
Create a new employee.

**Calls:** `POST /employees`

---

#### 4. updateEmployee
Update an existing employee.

**Calls:** `PATCH /employees/:id`

---

#### 5. deleteEmployee
Delete an employee by ID.

**Calls:** `DELETE /employees/:id`

---

### Department Management (2 tools)

#### 6. getDepartments
Get all departments.

**Calls:** `GET /departments`

---

#### 7. getDepartmentById
Get specific department by ID.

**Calls:** `GET /departments/:id`

---

### Job Management (2 tools)

#### 8. getJobs
Get all job titles and salary ranges.

**Calls:** `GET /jobs`

---

#### 9. getJobById
Get specific job by ID.

**Calls:** `GET /jobs/:id`

---

## 📋 Setup

### 1. Tools are Already Registered

The tools are registered in `app.module.ts`:

```typescript
@Module({
  imports: [
    McpModule.forRoot({
      name: 'hr-management-mcp',
      version: '1.0.0',
      transport: McpTransportType.STDIO,  // ← CRITICAL: Must specify STDIO transport!
    }),
    // ... other modules
  ],
  providers: [
    AppService,
    EmployeesTool,      // ← Registered here
    DepartmentsTool,    // ← Registered here
    JobsTool,           // ← Registered here
  ],
})
export class AppModule {}
```

**⚠️ IMPORTANT:** You **must** specify `transport: McpTransportType.STDIO` for Cursor integration!

### 2. Build the Project

```bash
npm run build
```

This creates `dist/mcp-main.js` which Cursor will execute.

### 3. Configure Cursor

Add to your Cursor's `mcp.json`:

```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["C:\\Users\\YourUsername\\path\\to\\hr-management\\dist\\mcp-main.js"],
      "env": {
        "API_BASE_URL": "http://localhost:3000"
      }
    }
  }
}
```

### 4. Start Your API

The MCP server needs your API running:

```bash
npm run start:dev
```

### 5. Restart Cursor

Completely close and reopen Cursor.

---

## 🎯 Adding New Tools

Adding a new tool is super simple with `@rekog/mcp-nest`!

### Example: Add a "getLocations" tool

1. **Create or update tool class:**

```typescript
// src/mcp/tools/locations.tool.ts
import { Injectable } from '@nestjs/common';
import { Tool, Context } from '@rekog/mcp-nest';
import { z } from 'zod';

@Injectable()
export class LocationsTool {
  private readonly apiBaseUrl =
    process.env.API_BASE_URL || 'http://localhost:3000';

  @Tool({
    name: 'getLocations',
    description: 'Get all office locations',
    parameters: z.object({}),
  })
  async getLocations(_params: any, context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/locations`);
    const data = await response.json();

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }
}
```

2. **Register in app.module.ts:**

```typescript
import { LocationsTool } from './mcp/tools/locations.tool';

@Module({
  // ...
  providers: [
    AppService,
    EmployeesTool,
    DepartmentsTool,
    JobsTool,
    LocationsTool,  // ← Add here
  ],
})
export class AppModule {}
```

3. **Rebuild and restart Cursor:**

```bash
npm run build
# Restart Cursor
```

That's it! Your new tool is available.

---

## 📝 Tool Method Signature

Every tool method follows this pattern:

```typescript
@Tool({
  name: 'toolName',
  description: 'What the tool does',
  parameters: z.object({
    // Zod schema for parameters
  }),
})
async toolMethod(params: any, context: Context) {
  // context.reportProgress() - optional progress updates
  // Make HTTP call to your API
  // Return formatted response
  
  return {
    content: [
      {
        type: 'text' as const,
        text: 'Response text',
      },
    ],
  };
}
```

---

## 🐛 Troubleshooting

### Issue: "Failed to fetch http://localhost:3000/..."

**Problem:** MCP can't reach your API

**Fix:**
1. ✅ Start your API: `npm run start:dev`
2. ✅ Test manually: `curl http://localhost:3000/employees`
3. ✅ Check `API_BASE_URL` in `mcp.json`

---

### Issue: "Loading tools..." forever

**Problem:** Cursor can't start MCP server

**Fix:**
1. ✅ Use absolute path in `mcp.json`
2. ✅ Rebuild: `npm run build`
3. ✅ Verify file exists: `ls dist/mcp-main.js`
4. ✅ Completely restart Cursor

---

### Issue: Tools work but return errors

**Problem:** API is reachable but has issues

**Fix:**
1. ✅ Check API logs in terminal
2. ✅ Ensure MySQL is running: `docker ps`
3. ✅ Test endpoint directly: `curl http://localhost:3000/employees`

---

## 🎉 Benefits of @rekog/mcp-nest

1. **Clean Code**: Tools are simple classes with decorators
2. **Type Safety**: Zod schemas validate parameters
3. **NestJS Integration**: Uses DI, lifecycle hooks, etc.
4. **Progress Updates**: Built-in `context.reportProgress()`
5. **Easy Testing**: Tools are injectable services
6. **Scalable**: Add tools without touching bootstrap code

---

## 📚 Resources

- [@rekog/mcp-nest GitHub](https://github.com/rekog-labs/mcp-nest)
- [MCP Documentation](https://modelcontextprotocol.io/)
- [Zod Documentation](https://zod.dev/)

---

**Happy MCP development! 🤖✨**

