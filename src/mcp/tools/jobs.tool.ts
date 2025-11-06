import { Injectable } from '@nestjs/common';
import { Tool, Context } from '@rekog/mcp-nest';
import { z } from 'zod';

@Injectable()
export class JobsTool {
  private readonly apiBaseUrl = process.env.API_BASE_URL || 'http://localhost:3000';

  @Tool({
    name: 'getJobs',
    description: 'Get all job titles and salary ranges.',
    parameters: z.object({}),
  })
  async getJobs(_params: any, _context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/jobs`);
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
    name: 'getJobById',
    description: 'Get a specific job by ID.',
    parameters: z.object({
      id: z.number().describe('Job ID'),
    }),
  })
  async getJobById({ id }: { id: number }, _context: Context) {
    const response = await fetch(`${this.apiBaseUrl}/jobs/${id}`);

    if (!response.ok) {
      throw new Error(`Job with ID ${id} not found`);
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
