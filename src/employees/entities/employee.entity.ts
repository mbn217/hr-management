import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { Job } from '../../jobs/entities/job.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn()
  employee_id: number;

  @Column({ length: 20, nullable: true })
  first_name: string;

  @Column({ length: 25 })
  last_name: string;

  @Column({ length: 25, unique: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone_number: string;

  @Column({ type: 'date' })
  hire_date: Date;

  @Column()
  job_id: number;

  @Column({ type: 'decimal', precision: 8, scale: 2 })
  salary: number;

  @Column({ nullable: true })
  manager_id: number;

  @Column({ nullable: true })
  department_id: number;

  @ManyToOne(() => Job, (job) => job.employees)
  @JoinColumn({ name: 'job_id' })
  job: Job;

  @ManyToOne(() => Department, (department) => department.employees)
  @JoinColumn({ name: 'department_id' })
  department: Department;

  @ManyToOne(() => Employee, (employee) => employee.subordinates, { nullable: true })
  @JoinColumn({ name: 'manager_id' })
  manager: Employee;

  @OneToMany(() => Employee, (employee) => employee.manager)
  subordinates: Employee[];
}
