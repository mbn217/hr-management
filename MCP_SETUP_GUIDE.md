# MCP Server Setup Guide

This guide will help you set up the Model Context Protocol (MCP) server for use with Cursor AI.

## 🎯 Quick Start

### Step 1: Create the Database Table

```bash
docker exec -i hr-mysql mysql -u root -proot hr < database/create-mcp-users-table.sql
```

### Step 2: Build the Project

```bash
npm run build
```

This will build both the NestJS API and the MCP server.

### Step 3: Configure Cursor

1. Open your Cursor settings or create/edit `~/.cursor/mcp.json` (macOS/Linux) or `%USERPROFILE%\.cursor\mcp.json` (Windows)

2. Add the following configuration (**replace the path with your absolute project path**):

#### Windows:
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

#### macOS/Linux:
```json
{
  "mcpServers": {
    "hr-management": {
      "command": "node",
      "args": ["/absolute/path/to/hr-management/dist/mcp.server.js"],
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

### Step 4: Restart Cursor

After updating the `mcp.json` file, restart Cursor completely for the changes to take effect.

### Step 5: Verify It's Working

Ask Cursor:
> "Use the hr-management MCP server to get all users"

You should see Cursor call the `getUsers` tool and return the list of users!

## 🔧 Available Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Build both API and MCP server |
| `npm run build:mcp` | Build only the MCP server |
| `npm run start:dev` | Start the NestJS API in development mode |
| `npm run start:mcp` | Manually start the MCP server (for testing only) |

## 📝 Example Usage in Cursor

Once set up, you can interact with the MCP server through Cursor AI:

### Get All Users
```
Show me all users from the MCP database
```

### Create a New User
```
Create a new user with name "Sarah Johnson" and email "sarah@hrmanagement.com" with role "manager"
```

### Get User by ID
```
Get the user with ID 2
```

### Delete a User
```
Delete the user with ID 5
```

## 🐛 Troubleshooting

### Issue: Cursor shows "Loading tools..." forever

**Solutions:**
1. Ensure you used the **absolute path** to `dist/mcp.server.js` in `mcp.json`
2. Rebuild the project: `npm run build`
3. Completely restart Cursor
4. Check that MySQL is running: `docker ps`

### Issue: "Cannot find module" error

**Solutions:**
1. Install dependencies: `npm install`
2. Rebuild: `npm run build`
3. Check that `dist/mcp.server.js` exists

### Issue: Database connection errors

**Solutions:**
1. Ensure Docker MySQL is running: `docker-compose up -d`
2. Verify the database exists:
   ```bash
   docker exec hr-mysql mysql -u root -proot -e "SHOW DATABASES;"
   ```
3. Check that the `mcp_users` table exists:
   ```bash
   docker exec hr-mysql mysql -u root -proot hr -e "SHOW TABLES;"
   ```

### Issue: Tools not working correctly

**Solutions:**
1. Check the build output: `ls -la dist/mcp.server.js`
2. Verify the server can connect to DB manually:
   ```bash
   npm run start:mcp
   ```
3. Check Cursor's console/logs for error messages

## 🔐 Security Best Practices

1. **Never commit credentials**: Keep your `.env` file in `.gitignore`
2. **Use environment variables**: Don't hardcode passwords in `mcp.json`
3. **Restrict database access**: Use a dedicated DB user with limited privileges
4. **Use HTTPS in production**: If deploying the API, use secure connections

## 📚 Additional Resources

- [MCP Documentation](https://modelcontextprotocol.io/)
- [Cursor MCP Setup](https://docs.cursor.com/mcp)
- [TypeORM Documentation](https://typeorm.io/)
- [NestJS Documentation](https://docs.nestjs.com/)

## 🎉 Success!

If everything is set up correctly, you should now be able to use natural language in Cursor to interact with your HR Management database through the MCP server!

Try asking:
> "Show me all MCP users and then create a new user named Alice with email alice@test.com"

Cursor will automatically call the tools in sequence! 🚀

