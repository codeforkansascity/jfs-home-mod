import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne } from 'typeorm';
import { UserSession } from './user-session.entity';
import { Role } from './role.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;

  @Column({ unique: true })
  public username: string;

  @Column({ select: false, nullable: true })
  public password: string;

  @OneToMany(() => UserSession, session => session.user)
  public sessions: Array<UserSession>;

  @Column({ default: false })
  public isSuperUser: boolean;

  @Column({ nullable: true })
  public roleId?: string;

  @ManyToOne(() => Role)
  public role: Role;
}
