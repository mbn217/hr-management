import { Injectable } from '@nestjs/common';
import { Tool, Context } from '@rekog/mcp-nest';
import { z } from 'zod';

@Injectable()
export class EmployeesTool {
  private readonly apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

  @Tool({
    name: 'getEmployees',
    description:
      'Get all employees from the HR database. Can optionally filter by department ID or manager ID.',
    parameters: z.object({
      departmentId: z.number().optional().describe('Filter employees by department ID'),
      managerId: z.number().optional().describe('Filter employees by manager ID'),
    }),
  })
  async getEmployees(
    { departmentId, managerId }: { departmentId?: number; managerId?: number },
    _context: Context,
  ) {
    let url = `${this.apiBaseUrl}/employees`;
    const params = new URLSearchParams();

    if (departmentId) params.append('departmentId', departmentId.toString());
    if (managerId) params.append('managerId', managerId.toString());

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await fetch(url);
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

  @Tool({
    name: 'getEmployeeById',
    description:
      'Get a specific employee by their ID. Returns detailed information including job, department, manager, and subordinates.',
    parameters: z.object({
      id: z.number().describe('Employee ID'),
    }),
  })
  async getEmployeeById({ id }: { id: number }, _context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/employees/${id}`);

    if (!response.ok) {
      throw new Error(`Employee with ID ${id} not found`);
    }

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

  @Tool({
    name: 'createEmployee',
    description: 'Create a new employee in the HR system.',
    parameters: z.object({
      first_name: z
        .string()
        .optional()
        .describe('Employee first name (optional, max 20 characters)'),
      last_name: z.string().describe('Employee last name (required, max 25 characters)'),
      email: z
        .string()
        .email()
        .describe('Employee email (required, must be unique, max 25 characters)'),
      phone_number: z.string().optional().describe('Phone number (optional, max 20 characters)'),
      hire_date: z.string().describe('Hire date in YYYY-MM-DD format (required)'),
      job_id: z.number().describe('Job ID (required)'),
      salary: z.number().describe('Salary (required)'),
      manager_id: z.number().optional().describe('Manager ID (optional)'),
      department_id: z.number().optional().describe('Department ID (optional)'),
    }),
  })
  async createEmployee(params: any, _context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/employees`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to create employee: ${error}`);
    }

    const data = await response.json();

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(
            {
              success: true,
              message: 'Employee created successfully',
              data,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  @Tool({
    name: 'updateEmployee',
    description: 'Update an existing employee by ID.',
    parameters: z.object({
      id: z.number().describe('Employee ID to update'),
      first_name: z.string().optional().describe('Employee first name'),
      last_name: z.string().optional().describe('Employee last name'),
      email: z.string().email().optional().describe('Employee email'),
      phone_number: z.string().optional().describe('Phone number'),
      hire_date: z.string().optional().describe('Hire date in YYYY-MM-DD format'),
      job_id: z.number().optional().describe('Job ID'),
      salary: z.number().optional().describe('Salary'),
      manager_id: z.number().optional().describe('Manager ID'),
      department_id: z.number().optional().describe('Department ID'),
    }),
  })
  async updateEmployee(params: any, _context: Context) {
    const { id, ...updateData } = params;

    const response = await fetch(`${this.apiBaseUrl}/employees/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to update employee: ${error}`);
    }

    const data = await response.json();

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(
            {
              success: true,
              message: 'Employee updated successfully',
              data,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  @Tool({
    name: 'deleteEmployee',
    description: 'Delete an employee by their ID.',
    parameters: z.object({
      id: z.number().describe('Employee ID to delete'),
    }),
  })
  async deleteEmployee({ id }: { id: number }, _context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/employees/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`Failed to delete employee with ID ${id}`);
    }

    return {
      content: [
        {
          type: 'text' as const,
          text: JSON.stringify(
            {
              success: true,
              message: `Employee with ID ${id} deleted successfully`,
            },
            null,
            2,
          ),
        },
      ],
    };
  }
}
