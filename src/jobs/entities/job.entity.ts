import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Employee } from '../../employees/entities/employee.entity';

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn()
  job_id: number;

  @Column({ length: 35 })
  job_title: string;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  min_salary: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  max_salary: number;

  @OneToMany(() => Employee, (employee) => employee.job)
  employees: Employee[];
}
