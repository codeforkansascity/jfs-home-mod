import { BaseEntity } from "../common";
import { Column, Entity, ManyToMany } from "typeorm";
import { Application } from "./application.entity";


@Entity()
export class Organization extends BaseEntity {
  @Column()
  public name: string;

  @Column()
  public description: string;

  @Column()
  public email: string;

  @Column()
  public phone: string;

  @Column({ nullable: true })
  public website: string;

  @Column({ default: true })
  public isActive: boolean;

  @Column({ nullable: true, array: true, type: 'varchar' })
  public serviceTypes: Array<string>;

  @Column({ type: 'int', nullable: true })
  public maxIncome: number;

  @Column({ nullable: true })
  public serviceArea: string;

  @ManyToMany(() => Application, application => application.organizations)
  public applications: Array<Application>;
}