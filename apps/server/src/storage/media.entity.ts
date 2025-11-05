import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class Media {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;
  
  @Column()
  public key: string;

  @Column()
  public contentType: string;

  @Column({ type: 'integer' })
  public contentSize: number;

  @Column()
  public name: string;

  @Column({ type: 'simple-json', nullable: true  })
  public metadata?: unknown;
}