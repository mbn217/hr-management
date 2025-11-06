#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';

// API Base URL - defaults to localhost:3000
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';

// Helper function to make HTTP requests
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed (${response.status}): ${errorText}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { success: true, message: 'Operation completed successfully' };
    }

    return await response.json();
  } catch (error: any) {
    throw new Error(`Failed to fetch ${url}: ${error.message}`);
  }
}

// Define MCP tools
const tools: Tool[] = [
  {
    name: 'getEmployees',
    description:
      'Get all employees from the HR database. Can optionally filter by department ID or manager ID.',
    inputSchema: {
      type: 'object',
      properties: {
        departmentId: {
          type: 'number',
          description: 'Filter employees by department ID (optional)',
        },
        managerId: {
          type: 'number',
          description: 'Filter employees by manager ID (optional)',
        },
      },
    },
  },
  {
    name: 'getEmployeeById',
    description:
      'Get a specific employee by their ID. Returns detailed information including job, department, manager, and subordinates.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'Employee ID',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'createEmployee',
    description: 'Create a new employee in the HR system.',
    inputSchema: {
      type: 'object',
      properties: {
        first_name: {
          type: 'string',
          description: 'Employee first name (optional, max 20 characters)',
        },
        last_name: {
          type: 'string',
          description: 'Employee last name (required, max 25 characters)',
        },
        email: {
          type: 'string',
          description: 'Employee email (required, must be unique, max 25 characters)',
        },
        phone_number: {
          type: 'string',
          description: 'Phone number (optional, max 20 characters)',
        },
        hire_date: {
          type: 'string',
          description: 'Hire date in YYYY-MM-DD format (required)',
        },
        job_id: {
          type: 'number',
          description: 'Job ID (required)',
        },
        salary: {
          type: 'number',
          description: 'Salary (required)',
        },
        manager_id: {
          type: 'number',
          description: 'Manager ID (optional)',
        },
        department_id: {
          type: 'number',
          description: 'Department ID (optional)',
        },
      },
      required: ['last_name', 'email', 'hire_date', 'job_id', 'salary'],
    },
  },
  {
    name: 'updateEmployee',
    description: 'Update an existing employee by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'Employee ID to update',
        },
        first_name: {
          type: 'string',
          description: 'Employee first name (optional)',
        },
        last_name: {
          type: 'string',
          description: 'Employee last name (optional)',
        },
        email: {
          type: 'string',
          description: 'Employee email (optional)',
        },
        phone_number: {
          type: 'string',
          description: 'Phone number (optional)',
        },
        hire_date: {
          type: 'string',
          description: 'Hire date in YYYY-MM-DD format (optional)',
        },
        job_id: {
          type: 'number',
          description: 'Job ID (optional)',
        },
        salary: {
          type: 'number',
          description: 'Salary (optional)',
        },
        manager_id: {
          type: 'number',
          description: 'Manager ID (optional)',
        },
        department_id: {
          type: 'number',
          description: 'Department ID (optional)',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'deleteEmployee',
    description: 'Delete an employee by their ID.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'Employee ID to delete',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'getDepartments',
    description: 'Get all departments from the HR database.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'getDepartmentById',
    description: 'Get a specific department by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'Department ID',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'getJobs',
    description: 'Get all job titles and salary ranges.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'getJobById',
    description: 'Get a specific job by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          description: 'Job ID',
        },
      },
      required: ['id'],
    },
  },
];

// Tool handlers - call REST API endpoints
async function handleGetEmployees(args: any) {
  let endpoint = '/employees';
  const params = new URLSearchParams();

  if (args.departmentId) {
    params.append('departmentId', args.departmentId.toString());
  }
  if (args.managerId) {
    params.append('managerId', args.managerId.toString());
  }

  if (params.toString()) {
    endpoint += `?${params.toString()}`;
  }

  const data = await fetchAPI(endpoint);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

async function handleGetEmployeeById(args: any) {
  const data = await fetchAPI(`/employees/${args.id}`);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

async function handleCreateEmployee(args: any) {
  const data = await fetchAPI('/employees', {
    method: 'POST',
    body: JSON.stringify(args),
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            success: true,
            message: 'Employee created successfully',
            data: data,
          },
          null,
          2,
        ),
      },
    ],
  };
}

async function handleUpdateEmployee(args: any) {
  const { id, ...updateData } = args;
  const data = await fetchAPI(`/employees/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updateData),
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            success: true,
            message: 'Employee updated successfully',
            data: data,
          },
          null,
          2,
        ),
      },
    ],
  };
}

async function handleDeleteEmployee(args: any) {
  await fetchAPI(`/employees/${args.id}`, {
    method: 'DELETE',
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            success: true,
            message: `Employee with ID ${args.id} deleted successfully`,
          },
          null,
          2,
        ),
      },
    ],
  };
}

async function handleGetDepartments() {
  const data = await fetchAPI('/departments');

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

async function handleGetDepartmentById(args: any) {
  const data = await fetchAPI(`/departments/${args.id}`);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

async function handleGetJobs() {
  const data = await fetchAPI('/jobs');

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

async function handleGetJobById(args: any) {
  const data = await fetchAPI(`/jobs/${args.id}`);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

// Main function
async function main() {
  console.error(`HR Management MCP Server starting...`);
  console.error(`API Base URL: ${API_BASE_URL}`);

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
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    console.error(`Listing ${tools.length} available tools`);
    return { tools };
  });

  // Call tool handler
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    console.error(`Tool called: ${name} with args:`, JSON.stringify(args));

    try {
      let result;

      switch (name) {
        case 'getEmployees':
          result = await handleGetEmployees(args || {});
          break;
        case 'getEmployeeById':
          result = await handleGetEmployeeById(args);
          break;
        case 'createEmployee':
          result = await handleCreateEmployee(args);
          break;
        case 'updateEmployee':
          result = await handleUpdateEmployee(args);
          break;
        case 'deleteEmployee':
          result = await handleDeleteEmployee(args);
          break;
        case 'getDepartments':
          result = await handleGetDepartments();
          break;
        case 'getDepartmentById':
          result = await handleGetDepartmentById(args);
          break;
        case 'getJobs':
          result = await handleGetJobs();
          break;
        case 'getJobById':
          result = await handleGetJobById(args);
          break;
        default:
          throw new Error(`Unknown tool: ${name}`);
      }

      console.error(`Tool ${name} completed successfully`);
      return result;
    } catch (error: any) {
      console.error(`Tool ${name} failed:`, error.message);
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
  console.error('Waiting for requests from Cursor...');
}

// Run the server
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
