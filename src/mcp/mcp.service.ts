import { Injectable, Logger } from '@nestjs/common';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { UsersService } from './services/users.service';
import { getUsersTool, createUserTool, getUserByIdTool, deleteUserTool } from './tools/users.tools';

@Injectable()
export class McpService {
  private readonly logger = new Logger(McpService.name);
  private server: Server;
  private tools: Tool[];

  constructor(private readonly usersService: UsersService) {
    this.initializeServer();
  }

  private initializeServer() {
    this.server = new Server(
      {
        name: 'hr-management-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      },
    );

    // Register tools
    this.tools = [
      {
        name: getUsersTool.name,
        description: getUsersTool.description,
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: createUserTool.name,
        description: createUserTool.description,
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'User full name (2-100 characters)',
              minLength: 2,
              maxLength: 100,
            },
            email: {
              type: 'string',
              description: 'User email address (must be unique)',
              format: 'email',
              maxLength: 100,
            },
            role: {
              type: 'string',
              description: 'User role (optional, e.g., admin, user, manager)',
              maxLength: 50,
            },
          },
          required: ['name', 'email'],
        },
      },
      {
        name: getUserByIdTool.name,
        description: getUserByIdTool.description,
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'number',
              description: 'User ID',
              minimum: 1,
            },
          },
          required: ['id'],
        },
      },
      {
        name: deleteUserTool.name,
        description: deleteUserTool.description,
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'number',
              description: 'User ID to delete',
              minimum: 1,
            },
          },
          required: ['id'],
        },
      },
    ];

    this.setupHandlers();
    this.logger.log('MCP Server initialized');
  }

  private setupHandlers() {
    // List tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: this.tools,
    }));

    // Call tool handler
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        const { name, arguments: args } = request.params;

        switch (name) {
          case 'getUsers':
            return await this.handleGetUsers();

          case 'createUser':
            return await this.handleCreateUser(args);

          case 'getUserById':
            return await this.handleGetUserById(args);

          case 'deleteUser':
            return await this.handleDeleteUser(args);

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        this.logger.error(`Tool execution error: ${error.message}`, error.stack);
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async handleGetUsers() {
    const users = await this.usersService.findAll();
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              count: users.length,
              users: users,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  private async handleCreateUser(args: any) {
    const user = await this.usersService.create({
      name: args.name,
      email: args.email,
      role: args.role,
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              message: 'User created successfully',
              user: user,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  private async handleGetUserById(args: any) {
    const user = await this.usersService.findOne(args.id);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              user: user,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  private async handleDeleteUser(args: any) {
    await this.usersService.remove(args.id);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              success: true,
              message: `User with ID ${args.id} deleted successfully`,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  async handleHttpRequest(body: any) {
    try {
      const { jsonrpc, id, method, params } = body;

      // Handle JSON-RPC 2.0 format (for Cursor and other MCP clients)
      const isJsonRpc = jsonrpc === '2.0';

      if (method === 'tools/list' || method === 'initialize') {
        const result = {
          tools: this.tools,
        };
        
        if (isJsonRpc) {
          return {
            jsonrpc: '2.0',
            id: id || 1,
            result: result,
          };
        }
        return result;
      }

      if (method === 'tools/call') {
        const { name, arguments: args } = params;
        let result;

        switch (name) {
          case 'getUsers':
            result = await this.handleGetUsers();
            break;
          case 'createUser':
            result = await this.handleCreateUser(args);
            break;
          case 'getUserById':
            result = await this.handleGetUserById(args);
            break;
          case 'deleteUser':
            result = await this.handleDeleteUser(args);
            break;
          default:
            throw new Error(`Unknown tool: ${name}`);
        }

        if (isJsonRpc) {
          return {
            jsonrpc: '2.0',
            id: id || 1,
            result: result,
          };
        }
        return result;
      }

      throw new Error(`Unknown method: ${method}`);
    } catch (error) {
      this.logger.error(`HTTP request error: ${error.message}`, error.stack);
      
      // Return JSON-RPC error format if applicable
      if (body.jsonrpc === '2.0') {
        return {
          jsonrpc: '2.0',
          id: body.id || 1,
          error: {
            code: -32603,
            message: error.message,
          },
        };
      }
      throw error;
    }
  }

  getServer(): Server {
    return this.server;
  }
}

