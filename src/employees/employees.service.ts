import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}

  async create(createEmployeeDto: CreateEmployeeDto): Promise<Employee> {
    try {
      const employee = this.employeeRepository.create(createEmployeeDto);
      return await this.employeeRepository.save(employee);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        if (error.message.includes('Duplicate entry')) {
          throw new ConflictException('Email already exists');
        }
        if (error.message.includes('foreign key constraint')) {
          throw new BadRequestException('Invalid job_id, manager_id, or department_id');
        }
      }
      throw new BadRequestException('Failed to create employee');
    }
  }

  async findAll(): Promise<Employee[]> {
    return await this.employeeRepository.find({
      relations: ['job', 'department', 'manager'],
      order: { employee_id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { employee_id: id },
      relations: ['job', 'department', 'manager', 'subordinates'],
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    return employee;
  }

  async findByDepartment(departmentId: number): Promise<Employee[]> {
    return await this.employeeRepository.find({
      where: { department_id: departmentId },
      relations: ['job', 'department', 'manager'],
      order: { employee_id: 'ASC' },
    });
  }

  async findByManager(managerId: number): Promise<Employee[]> {
    return await this.employeeRepository.find({
      where: { manager_id: managerId },
      relations: ['job', 'department'],
      order: { employee_id: 'ASC' },
    });
  }

  async update(id: number, updateEmployeeDto: UpdateEmployeeDto): Promise<Employee> {
    const employee = await this.findOne(id);

    try {
      Object.assign(employee, updateEmployeeDto);
      return await this.employeeRepository.save(employee);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        if (error.message.includes('Duplicate entry')) {
          throw new ConflictException('Email already exists');
        }
        if (error.message.includes('foreign key constraint')) {
          throw new BadRequestException('Invalid job_id, manager_id, or department_id');
        }
      }
      throw new BadRequestException('Failed to update employee');
    }
  }

  async remove(id: number): Promise<void> {
    const employee = await this.findOne(id);
    await this.employeeRepository.remove(employee);
  }
}
