#!/bin/bash

# HR Management API - Setup Script
# This script automates the initial setup process

set -e  # Exit on error

echo "🚀 HR Management API - Setup Script"
echo "===================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js found: $(node --version)${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ npm found: $(npm --version)${NC}"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Docker found: $(docker --version)${NC}"

# Check if docker-compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ docker-compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ docker-compose found: $(docker-compose --version)${NC}"
echo ""

# Step 1: Install dependencies
echo -e "${YELLOW}📦 Step 1/4: Installing npm dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

# Step 2: Create .env file
echo -e "${YELLOW}⚙️  Step 2/4: Creating .env file...${NC}"
if [ -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file already exists. Skipping...${NC}"
else
    cp env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
fi
echo ""

# Step 3: Start MySQL with Docker (pre-populated database)
echo -e "${YELLOW}🐳 Step 3/4: Starting pre-populated MySQL container...${NC}"
echo -e "${YELLOW}   This includes 107 employees with sample HR data${NC}"
docker-compose up -d
echo -e "${GREEN}✓ MySQL container started${NC}"
echo ""

# Step 4: Wait for MySQL to be ready
echo -e "${YELLOW}⏳ Step 4/4: Waiting for MySQL to be ready (20 seconds)...${NC}"
sleep 20
echo -e "${GREEN}✓ MySQL should be ready${NC}"
echo ""

# Success message
echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}✅ Setup completed successfully!${NC}"
echo -e "${GREEN}=====================================${NC}"
echo ""
echo "To start the application, run:"
echo -e "${YELLOW}npm run start:dev${NC}"
echo ""
echo "The API will be available at:"
echo -e "${YELLOW}http://localhost:3000${NC}"
echo ""
echo "Test the API:"
echo -e "${YELLOW}curl http://localhost:3000/health${NC}"
echo -e "${YELLOW}curl http://localhost:3000/employees${NC}"
echo ""
echo "The database includes:"
echo "  ✓ 107 employees"
echo "  ✓ 27 departments"
echo "  ✓ 19 job titles"
echo "  ✓ 23 locations"
echo ""
echo "For more information, see:"
echo "  - README.md (full documentation)"
echo "  - QUICKSTART.md (quick start guide)"
echo ""
echo -e "${GREEN}Happy coding! 🎉${NC}"

