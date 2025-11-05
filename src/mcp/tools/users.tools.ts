import { z } from 'zod';

export const getUsersTool = {
  name: 'getUsers',
  description: 'Retrieve all users from the database. Returns a list of users with their details.',
  inputSchema: z.object({}),
};

export const createUserTool = {
  name: 'createUser',
  description: 'Create a new user in the database. Requires name and email, with optional role.',
  inputSchema: z.object({
    name: z.string().min(2).max(100).describe('User full name (2-100 characters)'),
    email: z.string().email().max(100).describe('User email address (must be unique)'),
    role: z.string().max(50).optional().describe('User role (optional, e.g., admin, user, manager)'),
  }),
};

export const getUserByIdTool = {
  name: 'getUserById',
  description: 'Get a specific user by their ID',
  inputSchema: z.object({
    id: z.number().positive().describe('User ID'),
  }),
};

export const deleteUserTool = {
  name: 'deleteUser',
  description: 'Delete a user by their ID',
  inputSchema: z.object({
    id: z.number().positive().describe('User ID to delete'),
  }),
};

