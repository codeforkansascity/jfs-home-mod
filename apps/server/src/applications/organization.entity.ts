import { Column, Entity, ManyToMany } from 'typeorm';
import { BaseEntity } from '../common';
import { Application } from './application.entity';

@Entity()
export class Organization extends BaseEntity {
  @Column()
  public name: string;

  @Column('text')
  public description: string;

  @Column({ nullable: true })
  public logoUrl: string;

  @Column()
  public email: string;

  @Column()
  public phone: string;

  @Column({ nullable: true })
  public website: string;

  // Matching Criteria
  @Column({ default: true })
  public active: boolean;

  @Column({ nullable: true, array: true })
  public serviceTypes: Array<string>;

  @Column({ type: 'int', nullable: true })
  public maxIncome: number;

  @Column({ nullable: true })
  public serviceArea: string;

  @ManyToMany(() => Application, application => application.organizations)
  public applications: Application[];
}
