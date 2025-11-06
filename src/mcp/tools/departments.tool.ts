import { Injectable } from '@nestjs/common';
import { Tool, Context } from '@rekog/mcp-nest';
import { z } from 'zod';

@Injectable()
export class DepartmentsTool {
  private readonly apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

  @Tool({
    name: 'getDepartments',
    description: 'Get all departments from the HR database.',
    parameters: z.object({}),
  })
  async getDepartments(_params: any, _context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/departments`);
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
    name: 'getDepartmentById',
    description: 'Get a specific department by ID.',
    parameters: z.object({
      id: z.number().describe('Department ID'),
    }),
  })
  async getDepartmentById({ id }: { id: number }, _context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/departments/${id}`);

    if (!response.ok) {
      throw new Error(`Department with ID ${id} not found`);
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
}
