# Quick Start Guide

Get the HR Management API up and running in 3 minutes!

## 🚀 Quick Setup (4 Steps)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Create .env File

```bash
# Copy the example env file
cp env.example .env
```

Or create `.env` manually with:

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=root
DB_DATABASE=hr
```

### Step 3: Start Pre-populated Database

```bash
docker-compose up -d
```

Wait 10-20 seconds for MySQL to initialize. This downloads a Docker image with:
- ✅ MySQL 8.0
- ✅ Pre-created `hr` database
- ✅ 107 employees with sample data
- ✅ 7 tables (employees, departments, jobs, locations, countries, regions, dependents)

### Step 4: Start the Application

```bash
npm run start:dev
```

## ✅ Verify Installation

Visit: http://localhost:3000/health

You should see:

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "uptime": 1.234
}
```

## 🧪 Test the API

### Get All Employees

```bash
curl http://localhost:3000/employees
```

You should see a list of 107 employees with their details!

### Get a Specific Employee

```bash
curl http://localhost:3000/employees/100
```

### Get Employees in IT Department (department_id: 6)

```bash
curl http://localhost:3000/employees?departmentId=6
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

## 📊 Explore the Database

### View Tables Directly

```bash
# Connect to MySQL
docker exec -it hr-mysql mysql -u root -proot hr

# Then run SQL queries:
SHOW TABLES;
SELECT COUNT(*) FROM employees;
SELECT * FROM departments;
SELECT * FROM jobs;
exit
```

### Sample Queries

```bash
# Count employees
docker exec -it hr-mysql mysql -u root -proot hr -e "SELECT COUNT(*) FROM employees;"

# View departments
docker exec -it hr-mysql mysql -u root -proot hr -e "SELECT * FROM departments;"

# View jobs
docker exec -it hr-mysql mysql -u root -proot hr -e "SELECT * FROM jobs;"

# Top 5 highest paid employees
docker exec -it hr-mysql mysql -u root -proot hr -e "
SELECT first_name, last_name, salary 
FROM employees 
ORDER BY salary DESC 
LIMIT 5;
"
```

## 🛑 Stop Everything

```bash
# Stop the NestJS app (Ctrl+C in the terminal)

# Stop MySQL
docker-compose down
```

## 🔄 Start Fresh (Reset Database)

```bash
# Stop and remove everything including data
docker-compose down -v

# Start again (will re-download fresh data)
docker-compose up -d
```

## 💡 What's Included

The pre-populated database includes:

| Table | Records | Description |
|-------|---------|-------------|
| employees | 107 | Employee information with salaries |
| departments | 27 | Various departments |
| jobs | 19 | Job titles and salary ranges |
| locations | 23 | Office locations worldwide |
| countries | 25 | Countries where company operates |
| regions | 4 | Geographic regions |
| dependents | 30 | Employee dependents |

## 📚 Full Documentation

For complete documentation, see [README.md](README.md)

## 🆘 Need Help?

**Database won't start?**
- Make sure Docker is running: `docker ps`
- Check if port 3306 is available: `netstat -an | grep 3306`
- View logs: `docker-compose logs mysql`

**Can't connect to database?**
- Wait 20 seconds after `docker-compose up`
- Verify MySQL is healthy: `docker-compose ps`
- Check `.env` file exists with correct credentials

**App won't start?**
- Check if port 3000 is available
- Make sure `.env` file exists
- Verify dependencies are installed: `npm install`

---

**Happy Coding! 🎉**
