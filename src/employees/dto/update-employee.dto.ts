import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
  IsNumber,
  IsPositive,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  first_name?: string;

  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Last name must be at least 2 characters long' })
  @MaxLength(25, { message: 'Last name must not exceed 25 characters' })
  last_name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @MaxLength(25, { message: 'Email must not exceed 25 characters' })
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone_number?: string;

  @IsOptional()
  @IsDateString()
  hire_date?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  job_id?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  salary?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  manager_id?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  department_id?: number;
}
