import { Controller, Post, Body, Get, HttpCode, HttpStatus, UseGuards } from '@nestjs/common';
import { McpService } from './mcp.service';

@Controller('mcp')
export class McpController {
  constructor(private readonly mcpService: McpService) {}

  @Get()
  getInfo() {
    return {
      name: 'HR Management MCP Server',
      version: '1.0.0',
      description: 'Model Context Protocol server for HR Management API',
      transport: 'HTTP',
      tools: [
        'getUsers - Retrieve all users',
        'createUser - Create a new user',
        'getUserById - Get user by ID',
        'deleteUser - Delete a user',
      ],
    };
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  async handleMcpRequest(@Body() body: any) {
    return await this.mcpService.handleHttpRequest(body);
  }

  @Post('tools/list')
  @HttpCode(HttpStatus.OK)
  async listTools() {
    return await this.mcpService.handleHttpRequest({
      method: 'tools/list',
      params: {},
    });
  }

  @Post('tools/call')
  @HttpCode(HttpStatus.OK)
  async callTool(@Body() body: { name: string; arguments: any }) {
    return await this.mcpService.handleHttpRequest({
      method: 'tools/call',
      params: body,
    });
  }
}

