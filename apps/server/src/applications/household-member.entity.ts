import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common';
import { Application } from './application.entity';

@Entity()
export class HouseholdMember extends BaseEntity {
  @Column()
  public name: string;

  @Column({ type: 'date' })
  public dateOfBirth: Date;

  @ManyToOne(() => Application, application => application.householdMembers, { onDelete: 'CASCADE' })
  public application: Application;

  @Column()
  public applicationId: string;
}
