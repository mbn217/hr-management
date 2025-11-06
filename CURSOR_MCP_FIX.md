# Cursor MCP Integration Fix

## Problem
Cursor was showing "Loading tools..." indefinitely because the MCP server wasn't returning responses in JSON-RPC 2.0 format.

## Solution
Updated `src/mcp/mcp.service.ts` to handle JSON-RPC 2.0 requests and responses properly.

## What Changed

### Before:
```typescript
return {
  tools: this.tools,
};
```

### After:
```typescript
if (isJsonRpc) {
  return {
    jsonrpc: '2.0',
    id: id || 1,
    result: {
      tools: this.tools,
    },
  };
}
```

## Steps to Fix in Cursor

### 1. Restart Your NestJS Application
```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run start:dev
```

### 2. Update Cursor Settings

Make sure your `mcp.json` (in Cursor settings) has:

```json
{
  "mcpServers": {
    "hr-management": {
      "url": "http://localhost:3000/mcp",
      "transport": "http",
      "headers": {
        "Content-Type": "application/json"
      }
    }
  }
}
```

### 3. Reload Cursor MCP

1. Open Cursor Settings (Ctrl+,)
2. Go to **Tools & MCP**
3. Click the toggle to **disable** hr-management
4. Wait 2 seconds
5. Click the toggle to **enable** hr-management again
6. It should now show "2 tools enabled" or "4 tools enabled"

### 4. Verify It Works

Test with curl:

```bash
# Test JSON-RPC format (what Cursor uses)
curl -X POST http://localhost:3000/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

**Expected Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [
      {
        "name": "getUsers",
        "description": "Retrieve all users from the database...",
        "inputSchema": {...}
      },
      ...
    ]
  }
}
```

## Available Tools

Once working, you'll have access to:

1. **getUsers** - Get all users
2. **createUser** - Create a new user
3. **getUserById** - Get user by ID  
4. **deleteUser** - Delete a user

## Testing in Cursor

Once the tools load, you can ask Cursor AI:

- "Show me all users using the MCP tool"
- "Create a new user named Bob with email bob@test.com"
- "Get user with ID 1"
- "Delete user with ID 4"

## Troubleshooting

### Still showing "Loading tools"?

1. **Check if server is running:**
   ```bash
   curl http://localhost:3000/mcp
   ```
   Should return server info.

2. **Check logs:**
   Look at your terminal running `npm run start:dev` for any errors.

3. **Restart everything:**
   ```bash
   # Stop server
   Ctrl+C
   
   # Rebuild
   npm run build
   
   # Restart
   npm run start:dev
   
   # In Cursor: Disable & Re-enable the MCP server
   ```

4. **Verify database table exists:**
   ```bash
   docker exec hr-mysql mysql -u root -proot hr -e "SELECT COUNT(*) FROM mcp_users;"
   ```

### Tools load but don't work?

1. **Check database connection:**
   ```bash
   docker ps | grep hr-mysql
   ```

2. **Test tool directly:**
   ```bash
   curl -X POST http://localhost:3000/mcp \
     -H "Content-Type: application/json" \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"getUsers","arguments":{}}}'
   ```

## Common Issues

### Issue: "Cannot connect to server"
**Solution:** Make sure the NestJS app is running on port 3000

### Issue: "Tools not loading"
**Solution:** Server is running but not returning JSON-RPC format - you fixed this!

### Issue: "Tool execution failed"
**Solution:** Check database table exists and has data

## What Was Fixed

✅ Added JSON-RPC 2.0 support  
✅ Proper `jsonrpc`, `id`, `result` format  
✅ Error handling in JSON-RPC format  
✅ Support for both JSON-RPC and plain HTTP  
✅ Handles `initialize` method  

## Next Steps

1. Restart your NestJS server
2. Reload Cursor MCP integration
3. Watch for "4 tools enabled" status
4. Start using MCP tools in Cursor!

---

**Status:** ✅ Fixed - Restart server and reload Cursor MCP

