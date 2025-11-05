import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  IsNumber,
  IsPositive,
  IsOptional,
  IsDateString,
  IsDecimal,
} from 'class-validator';

export class CreateEmployeeDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  first_name?: string;

  @IsNotEmpty({ message: 'Last name is required' })
  @IsString()
  @MinLength(2, { message: 'Last name must be at least 2 characters long' })
  @MaxLength(25, { message: 'Last name must not exceed 25 characters' })
  last_name: string;

  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @MaxLength(25, { message: 'Email must not exceed 25 characters' })
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone_number?: string;

  @IsNotEmpty({ message: 'Hire date is required' })
  @IsDateString()
  hire_date: string;

  @IsNotEmpty({ message: 'Job ID is required' })
  @IsNumber()
  @IsPositive()
  job_id: number;

  @IsNotEmpty({ message: 'Salary is required' })
  @IsNumber()
  @IsPositive()
  salary: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  manager_id?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  department_id?: number;
}
