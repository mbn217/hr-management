# HR Management API

A modern REST API built with NestJS, TypeScript, TypeORM, and MySQL using a pre-populated HR sample database.

## 🚀 Features

- **NestJS Framework** - Progressive Node.js framework for building efficient and scalable server-side applications
- **TypeScript** - Full TypeScript support with strict typing
- **TypeORM** - Database ORM with entity relationships
- **Pre-populated HR Database** - Sample MySQL database with realistic HR data
- **Docker Compose** - Easy database setup with one command
- **DTO Validation** - Input validation using class-validator
- **Error Handling** - Global exception filters for consistent error responses
- **CRUD Operations** - Complete REST API endpoints for Employees
- **Complex Relationships** - Multi-level relationships between entities

## 📊 Database Schema

The HR database includes 7 interconnected tables:

### Tables:
1. **employees** - Employee information (107 records)
2. **departments** - Department data (27 departments)
3. **jobs** - Job titles and salary ranges (19 jobs)
4. **locations** - Office locations (23 locations)
5. **countries** - Country information (25 countries)
6. **regions** - Geographic regions (4 regions)
7. **dependents** - Employee dependents (30 dependents)

### Relationships:
- **Employees** → belong to Departments
- **Employees** → have Jobs
- **Employees** → report to Managers (self-referencing)
- **Employees** → have Dependents
- **Departments** → located in Locations
- **Locations** → in Countries
- **Countries** → in Regions

## 🤖 MCP Server (Model Context Protocol)

This project includes an **MCP server** for AI assistants like Cursor to interact with the database using natural language!

See [MCP_SETUP_GUIDE.md](./MCP_SETUP_GUIDE.md) for complete setup instructions.

**Quick MCP Setup:**
1. `docker exec -i hr-mysql mysql -u root -proot hr < database/create-mcp-users-table.sql`
2. `npm run build`
3. Configure `mcp.json` in Cursor (see MCP_SETUP_GUIDE.md)
4. Ask Cursor: "Show me all MCP users"

---

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)

## 🛠️ Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy from example
cp env.example .env
```

The `.env` file should contain:

```env
# Application
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=root
DB_DATABASE=hr
```

### 3. Start MySQL Database with Docker

Start the pre-populated MySQL container:

```bash
docker-compose up -d
```

This will download and start the `mbn217/hr-employee-db:final` image, which includes:
- MySQL 8.0
- Pre-created `hr` database
- 7 tables with sample data
- 107 employees and related data

Wait for the MySQL container to be healthy (about 10-20 seconds):

```bash
docker-compose ps
```

### 4. Start the Application

#### Development Mode (with hot reload)

```bash
npm run start:dev
```

#### Production Mode

```bash
# Build the application
npm run build

# Start the production server
npm run start:prod
```

The API will be available at: `http://localhost:3000`

## 📚 API Endpoints

### Health Check

- **GET** `/` - Welcome message
- **GET** `/health` - Health check endpoint

### Employees API

| Method | Endpoint | Description | Query Params |
|--------|----------|-------------|--------------|
| GET | `/employees` | Get all employees | `departmentId`, `managerId` |
| GET | `/employees/:id` | Get employee by ID | - |
| POST | `/employees` | Create new employee | - |
| PATCH | `/employees/:id` | Update employee | - |
| DELETE | `/employees/:id` | Delete employee | - |

## 🧪 Example API Requests

### Get All Employees

```bash
curl http://localhost:3000/employees
```

### Get Employee by ID

```bash
curl http://localhost:3000/employees/100
```

### Get Employees by Department

```bash
curl http://localhost:3000/employees?departmentId=5
```

### Get Employees by Manager

```bash
curl http://localhost:3000/employees?managerId=100
```

### Create a New Employee

```bash
curl -X POST http://localhost:3000/employees \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@company.com",
    "phone_number": "123.456.7890",
    "hire_date": "2024-01-15",
    "job_id": 4,
    "salary": 8000,
    "manager_id": 103,
    "department_id": 6
  }'
```

### Update an Employee

```bash
curl -X PATCH http://localhost:3000/employees/207 \
  -H "Content-Type: application/json" \
  -d '{
    "salary": 9000,
    "department_id": 8
  }'
```

### Delete an Employee

```bash
curl -X DELETE http://localhost:3000/employees/207
```

## 🗄️ Database Entities

### Employee Entity

```typescript
{
  employee_id: number;        // Primary key
  first_name: string;         // Employee first name
  last_name: string;          // Employee last name
  email: string;              // Unique email
  phone_number: string;       // Phone number
  hire_date: Date;            // Date hired
  job_id: number;             // Foreign key → jobs
  salary: number;             // Current salary
  manager_id: number;         // Foreign key → employees (self-reference)
  department_id: number;      // Foreign key → departments
}
```

### Sample Data Insights

- **107 employees** across various departments
- **27 departments** including Sales, IT, Finance, HR, etc.
- **19 different job titles** from President to Stock Clerk
- **23 office locations** worldwide
- **25 countries** across 4 regions
- **30 dependents** linked to employees

## ✅ Validation Rules

### CreateEmployeeDto

- `first_name`: Optional, max 20 characters
- `last_name`: **Required**, 2-25 characters
- `email`: **Required**, valid email format, max 25 characters, unique
- `phone_number`: Optional, max 20 characters
- `hire_date`: **Required**, valid date (YYYY-MM-DD)
- `job_id`: **Required**, positive number, must exist in jobs table
- `salary`: **Required**, positive number
- `manager_id`: Optional, positive number, must be valid employee
- `department_id`: Optional, positive number, must exist in departments table

### UpdateEmployeeDto

All fields are optional and follow the same validation rules as CreateEmployeeDto.

## 🛡️ Error Handling

The API includes comprehensive error handling:

- **400 Bad Request** - Invalid input or validation errors
- **404 Not Found** - Resource not found
- **409 Conflict** - Duplicate email or unique constraint violation
- **500 Internal Server Error** - Server-side errors

Error response format:

```json
{
  "statusCode": 400,
  "timestamp": "2024-01-01T12:00:00.000Z",
  "path": "/employees",
  "method": "POST",
  "error": "Bad Request",
  "message": "Email is required"
}
```

## 🐳 Docker Commands

```bash
# Start MySQL container
docker-compose up -d

# Stop MySQL container
docker-compose down

# View container logs
docker-compose logs -f mysql

# Remove container and volumes
docker-compose down -v

# Connect to MySQL shell
docker exec -it hr-mysql mysql -u root -proot hr

# View database tables
docker exec -it hr-mysql mysql -u root -proot hr -e "SHOW TABLES;"

# Count employees
docker exec -it hr-mysql mysql -u root -proot hr -e "SELECT COUNT(*) FROM employees;"
```

## 📁 Project Structure

```
hr-management/
├── src/
│   ├── common/
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   └── interceptors/
│   │       └── transform.interceptor.ts
│   ├── config/
│   │   └── typeorm.config.ts
│   ├── employees/
│   │   ├── dto/
│   │   │   ├── create-employee.dto.ts
│   │   │   └── update-employee.dto.ts
│   │   ├── entities/
│   │   │   └── employee.entity.ts
│   │   ├── employees.controller.ts
│   │   ├── employees.service.ts
│   │   └── employees.module.ts
│   ├── departments/
│   │   ├── entities/
│   │   │   └── department.entity.ts
│   │   └── departments.module.ts
│   ├── jobs/
│   │   ├── entities/
│   │   │   └── job.entity.ts
│   │   └── jobs.module.ts
│   ├── locations/
│   │   ├── entities/
│   │   │   └── location.entity.ts
│   │   └── locations.module.ts
│   ├── countries/
│   │   ├── entities/
│   │   │   └── country.entity.ts
│   │   └── countries.module.ts
│   ├── regions/
│   │   ├── entities/
│   │   │   └── region.entity.ts
│   │   └── regions.module.ts
│   ├── dependents/
│   │   ├── entities/
│   │   │   └── dependent.entity.ts
│   │   └── dependents.module.ts
│   ├── app.controller.ts
│   ├── app.service.ts
│   ├── app.module.ts
│   └── main.ts
├── docker-compose.yml
├── env.example
├── package.json
├── tsconfig.json
└── README.md
```

## 🔍 Exploring the Data

### View All Departments

```bash
docker exec -it hr-mysql mysql -u root -proot hr -e "SELECT * FROM departments;"
```

### View All Jobs

```bash
docker exec -it hr-mysql mysql -u root -proot hr -e "SELECT * FROM jobs;"
```

### View Employees with High Salaries

```bash
docker exec -it hr-mysql mysql -u root -proot hr -e "SELECT first_name, last_name, salary FROM employees WHERE salary > 10000 ORDER BY salary DESC;"
```

### View Employees by Department

```bash
docker exec -it hr-mysql mysql -u root -proot hr -e "
SELECT e.first_name, e.last_name, d.department_name 
FROM employees e 
JOIN departments d ON e.department_id = d.department_id 
LIMIT 10;
"
```

## 🚨 Troubleshooting

### Database Connection Issues

If you're having trouble connecting to the database:

1. Ensure Docker is running: `docker ps`
2. Check if MySQL container is healthy: `docker-compose ps`
3. Verify `.env` file has correct credentials
4. Wait 10-20 seconds after starting Docker for MySQL to initialize
5. Check logs: `docker-compose logs mysql`

### Port Already in Use

If port 3000 or 3306 is already in use:

1. Change the port in `.env` file (for app port 3000)
2. Or stop the conflicting service
3. For MySQL port: `docker-compose down` then edit `docker-compose.yml`

### Starting Fresh

To start with a fresh database:

```bash
# Stop and remove everything
docker-compose down -v

# Start again
docker-compose up -d
```

This will re-download the image with fresh data.

## 📝 Development Scripts

```bash
# Development
npm run start:dev          # Start with hot reload
npm run start:debug        # Start in debug mode

# Building
npm run build              # Build for production

# Linting & Formatting
npm run lint               # Run ESLint
npm run format             # Format code with Prettier

# Testing
npm test                   # Run tests
npm run test:watch         # Run tests in watch mode
npm run test:cov           # Generate coverage report
```

## 🎯 Next Steps

Now that you have a working HR API with sample data, you can:

1. **Explore the data** - Use the employee endpoints to see the existing data
2. **Add more endpoints** - Create controllers for departments, jobs, locations
3. **Add authentication** - Implement JWT authentication
4. **Add pagination** - Implement pagination for large result sets
5. **Add search** - Implement full-text search
6. **Add reports** - Create endpoints for HR reports and analytics
7. **Add tests** - Write unit and integration tests

## 📄 Database Source

This project uses the HR sample database from:
- **Docker Hub**: [mbn217/hr-employee-db](https://hub.docker.com/r/mbn217/hr-employee-db)
- **GitHub**: [Sample HR Database Schema](https://github.com/nomemory/neat-sample-databases-generators/tree/main/hr-mysql-sample-database)

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

HR Management API - Built with ❤️ using NestJS

---

**Happy Coding! 🚀**
