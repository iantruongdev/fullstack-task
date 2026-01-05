import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Player } from '@/modules/player/entities/player.entity';
import { UploadStatus } from '@/models/upload';

@Entity('upload')
export class Upload {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column()
	filename: string;

	@Column()
	originalName: string;

	@Column()
	mimeType: string;

	@Column({ type: 'bigint' })
	fileSize: number;

	@Column({ type: 'int' })
	totalParts: number;

	@Column({ nullable: true })
	s3Key: string;

	@Column({ nullable: true })
	s3UploadId: string;

	@Column({ type: 'json', nullable: false })
	completedParts: Array<{ PartNumber: number; ETag: string }>;

	@Column({
		type: 'enum',
		enum: [UploadStatus.QUEUED, UploadStatus.UPLOADING, UploadStatus.PAUSED, UploadStatus.COMPLETED, UploadStatus.FAILED, UploadStatus.CANCELLED],
		default: UploadStatus.QUEUED,
	})
	status: UploadStatus;

	@Column({ nullable: true })
	s3Url: string;

	@Column({ nullable: true })
	cdnUrl: string;

	@Column({ nullable: true })
	error: string;

	@Column({ type: 'int', nullable: true })
	playerId: number;

	@ManyToOne(() => Player, { nullable: true })
	@JoinColumn({ name: 'playerId' })
	player: Player;

	@Column({ type: 'int', default: 0 })
	retryCount: number;

	@CreateDateColumn()
	createdAt: Date;

	@UpdateDateColumn()
	updatedAt: Date;
}