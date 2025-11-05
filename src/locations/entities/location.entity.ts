import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Country } from '../../countries/entities/country.entity';
import { Department } from '../../departments/entities/department.entity';

@Entity('locations')
export class Location {
  @PrimaryGeneratedColumn()
  location_id: number;

  @Column({ length: 40, nullable: true })
  street_address: string;

  @Column({ length: 12, nullable: true })
  postal_code: string;

  @Column({ length: 30 })
  city: string;

  @Column({ length: 25, nullable: true })
  state_province: string;

  @Column({ length: 2 })
  country_id: string;

  @ManyToOne(() => Country, (country) => country.locations)
  @JoinColumn({ name: 'country_id' })
  country: Country;

  @OneToMany(() => Department, (department) => department.location)
  departments: Department[];
}
