import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Region } from '../../regions/entities/region.entity';
import { Location } from '../../locations/entities/location.entity';

@Entity('countries')
export class Country {
  @PrimaryColumn({ length: 2 })
  country_id: string;

  @Column({ length: 40, nullable: true })
  country_name: string;

  @Column({ nullable: true })
  region_id: number;

  @ManyToOne(() => Region, (region) => region.countries)
  @JoinColumn({ name: 'region_id' })
  region: Region;

  @OneToMany(() => Location, (location) => location.country)
  locations: Location[];
}
