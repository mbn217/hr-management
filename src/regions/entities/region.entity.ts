import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Country } from '../../countries/entities/country.entity';

@Entity('regions')
export class Region {
  @PrimaryGeneratedColumn()
  region_id: number;

  @Column({ length: 25, nullable: true })
  region_name: string;

  @OneToMany(() => Country, (country) => country.region)
  countries: Country[];
}
