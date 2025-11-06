#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { createConnection } from 'typeorm';
import { User } from './mcp/entities/user.entity.js';
import { config } from 'dotenv';

// Load environment variables
config();

// Define tools
const tools: Tool[] = [
  {
    name: 'getUsers',
    description: 'Retrieve all users from the database. Returns a list of users with their details.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'createUser',
    description: 'Create a new user in the database. Requires name and email, with optional role.',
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
    name: 'getUserById',
    description: 'Get a specific user by their ID',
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
    name: 'deleteUser',
    description: 'Delete a user by their ID',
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

// Database connection
let dataSource: any;

async function initializeDatabase() {
  dataSource = await createConnection({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_DATABASE || 'hr',
    entities: [User],
    synchronize: false,
    logging: false,
  });
}

// Tool handlers
async function handleGetUsers() {
  const userRepository = dataSource.getRepository(User);
  const users = await userRepository.find({ order: { id: 'DESC' } });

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

async function handleCreateUser(args: any) {
  const userRepository = dataSource.getRepository(User);
  const user = userRepository.create({
    name: args.name,
    email: args.email,
    role: args.role,
  });
  const savedUser = await userRepository.save(user);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            success: true,
            message: 'User created successfully',
            user: savedUser,
          },
          null,
          2,
        ),
      },
    ],
  };
}

async function handleGetUserById(args: any) {
  const userRepository = dataSource.getRepository(User);
  const user = await userRepository.findOne({ where: { id: args.id } });

  if (!user) {
    throw new Error(`User with ID ${args.id} not found`);
  }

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

async function handleDeleteUser(args: any) {
  const userRepository = dataSource.getRepository(User);
  const user = await userRepository.findOne({ where: { id: args.id } });

  if (!user) {
    throw new Error(`User with ID ${args.id} not found`);
  }

  await userRepository.remove(user);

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

// Main function
async function main() {
  // Initialize database
  await initializeDatabase();

  // Create MCP server
  const server = new Server(
    {
      name: 'hr-management-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  // List tools handler
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools,
  }));

  // Call tool handler
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
      const { name, arguments: args } = request.params;

      switch (name) {
        case 'getUsers':
          return await handleGetUsers();
        case 'createUser':
          return await handleCreateUser(args);
        case 'getUserById':
          return await handleGetUserById(args);
        case 'deleteUser':
          return await handleDeleteUser(args);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error: any) {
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

  // Start server with stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('HR Management MCP Server running on stdio');
}

// Run the server
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

