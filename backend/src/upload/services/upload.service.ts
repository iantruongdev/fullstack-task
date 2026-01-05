import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Upload } from '../entities/upload.entity';
import { InitUploadDto } from '../dtos/init-upload.dto';
import {
  S3Client,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { UploadStatus } from '@/models/upload';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);
  private s3Client: S3Client;
  private bucketName: string;
  private region: string;

  constructor(
    @InjectRepository(Upload)
    private uploadRepo: Repository<Upload>,
    private configService: ConfigService,
  ) {
    this.region = this.configService.get('AWS_REGION');
    this.bucketName = this.configService.get('S3_BUCKET_NAME');
    
    this.s3Client = new S3Client({
      region: this.region,
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY'),
      },
    });
  }

  async initUpload(dto: InitUploadDto, playerId?: number): Promise<{ upload: Upload; presignedUrls: string[] }> {
    const timestamp = Date.now();
    const sanitizedName = this.sanitizeFilename(dto.filename);
    const s3Key = `uploads/${playerId || 'anonymous'}/${timestamp}_${sanitizedName}`;

    this.logger.log(`Initializing S3 multipart upload for ${s3Key}`);

    // Create multipart upload in S3
    const createCommand = new CreateMultipartUploadCommand({
      Bucket: this.bucketName,
      Key: s3Key,
      ContentType: dto.mimeType,
      Metadata: {
        originalName: dto.filename,
        playerId: playerId?.toString() || '',
        uploadedAt: new Date().toISOString(),
      },
    });

    const s3Response = await this.s3Client.send(createCommand);

    const upload = this.uploadRepo.create({
      filename: sanitizedName,
      originalName: dto.filename,
      mimeType: dto.mimeType,
      fileSize: dto.fileSize,
      totalParts: dto.totalParts,
      s3Key,
      s3UploadId: s3Response.UploadId,
      completedParts: [],
      playerId,
      status: UploadStatus.QUEUED,
    });

    const savedUpload = await this.uploadRepo.save(upload);

    // Generate presigned URLs for all parts
    const presignedUrls = await this.generatePresignedUrls(savedUpload);

    this.logger.log(`Upload ${savedUpload.id} initialized with ${dto.totalParts} parts`);

    return { upload: savedUpload, presignedUrls };
  }

  private async generatePresignedUrls(upload: Upload): Promise<string[]> {
    const urls: string[] = [];
    const expiresIn = Number(this.configService.get('S3_UPLOAD_EXPIRATION', 3600));

    for (let partNumber = 1; partNumber <= upload.totalParts; partNumber++) {
      const command = new UploadPartCommand({
        Bucket: this.bucketName,
        Key: upload.s3Key,
        UploadId: upload.s3UploadId,
        PartNumber: partNumber,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });
      urls.push(url);
    }

    return urls;
  }

  async confirmPartUpload(uploadId: string, partNumber: number, etag: string): Promise<Upload> {
    const upload = await this.uploadRepo.findOne({ where: { id: uploadId } });
    if (!upload) throw new NotFoundException('Upload not found');

    if (upload.status === 'cancelled') {
      throw new BadRequestException('Upload was cancelled');
    }

    // Check if part already confirmed (idempotency)
    const exists = upload.completedParts.find(p => p.PartNumber === partNumber);
    if (exists) {
      this.logger.debug(`Part ${partNumber} already confirmed for upload ${uploadId}`);
      return upload;
    }

    // Add completed part
    upload.completedParts.push({ PartNumber: partNumber, ETag: etag });
    upload.completedParts.sort((a, b) => a.PartNumber - b.PartNumber);
    upload.status = UploadStatus.UPLOADING;

    this.logger.log(`Part ${partNumber}/${upload.totalParts} confirmed for upload ${uploadId}`);

    // If all parts uploaded, complete multipart upload
    if (upload.completedParts.length === upload.totalParts) {
      await this.completeMultipartUpload(upload);
    }

    return await this.uploadRepo.save(upload);
  }

  private async completeMultipartUpload(upload: Upload): Promise<void> {
    try {
      this.logger.log(`Completing multipart upload ${upload.id}`);

      const command = new CompleteMultipartUploadCommand({
        Bucket: this.bucketName,
        Key: upload.s3Key,
        UploadId: upload.s3UploadId,
        MultipartUpload: {
          Parts: upload.completedParts,
        },
      });

      const result = await this.s3Client.send(command);
      
      upload.s3Url = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${upload.s3Key}`;
      upload.cdnUrl = upload.s3Url; // If using CloudFront, update this
      upload.status = UploadStatus.COMPLETED;

      this.logger.log(`Upload ${upload.id} completed successfully`);
    } catch (error) {
      this.logger.error(`Failed to complete upload ${upload.id}:`, error);
      upload.status = UploadStatus.FAILED;
      upload.error = error.message;
      throw error;
    }
  }

  async pauseUpload(uploadId: string): Promise<Upload> {
    const upload = await this.uploadRepo.findOne({ where: { id: uploadId } });
    if (!upload) throw new NotFoundException('Upload not found');

    if (upload.status === 'uploading' || upload.status === 'queued') {
      upload.status = UploadStatus.PAUSED;
      this.logger.log(`Upload ${uploadId} paused`);
      return await this.uploadRepo.save(upload);
    }

    return upload;
  }

  async resumeUpload(uploadId: string): Promise<{ upload: Upload; presignedUrls: { [partNumber: number]: string } }> {
    const upload = await this.uploadRepo.findOne({ where: { id: uploadId } });
    if (!upload) throw new NotFoundException('Upload not found');

    if (upload.status !== 'paused' && upload.status !== 'failed') {
      return { upload, presignedUrls: {} };
    }

    upload.status = UploadStatus.UPLOADING;
    upload.retryCount += 1;
    await this.uploadRepo.save(upload);

    // Generate presigned URLs only for missing parts
    const missingParts = this.getMissingParts(upload);
    const presignedUrls = await this.generatePresignedUrlsForParts(upload, missingParts);

    this.logger.log(`Upload ${uploadId} resumed with ${missingParts.length} remaining parts`);

    return { upload, presignedUrls };
  }

  private getMissingParts(upload: Upload): number[] {
    const completedPartNumbers = upload.completedParts.map(p => p.PartNumber);
    const allParts = Array.from({ length: upload.totalParts }, (_, i) => i + 1);
    return allParts.filter(p => !completedPartNumbers.includes(p));
  }

  private async generatePresignedUrlsForParts(upload: Upload, partNumbers: number[]): Promise<{ [partNumber: number]: string }> {
    const urls: { [partNumber: number]: string } = {};
    const expiresIn = Number(this.configService.get('S3_UPLOAD_EXPIRATION', 3600));

    for (const partNumber of partNumbers) {
      const command = new UploadPartCommand({
        Bucket: this.bucketName,
        Key: upload.s3Key,
        UploadId: upload.s3UploadId,
        PartNumber: partNumber,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });
      urls[partNumber] = url;
    }

    return urls;
  }

  async cancelUpload(uploadId: string): Promise<Upload> {
    const upload = await this.uploadRepo.findOne({ where: { id: uploadId } });
    if (!upload) throw new NotFoundException('Upload not found');

    if (upload.status === 'completed') {
      throw new BadRequestException('Cannot cancel completed upload');
    }

    // Abort S3 multipart upload
    try {
      const command = new AbortMultipartUploadCommand({
        Bucket: this.bucketName,
        Key: upload.s3Key,
        UploadId: upload.s3UploadId,
      });
      await this.s3Client.send(command);
      this.logger.log(`S3 multipart upload aborted for ${uploadId}`);
    } catch (error) {
      this.logger.error(`Error aborting S3 upload ${uploadId}:`, error);
    }

    upload.status = UploadStatus.CANCELLED;
    return await this.uploadRepo.save(upload);
  }

  async getUploadStatus(uploadId: string): Promise<Upload> {
    const upload = await this.uploadRepo.findOne({ where: { id: uploadId } });
    if (!upload) throw new NotFoundException('Upload not found');
    return upload;
  }

  async getUserUploads(playerId: number, limit = 50): Promise<Upload[]> {
    return await this.uploadRepo.find({
      where: { playerId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  private sanitizeFilename(filename: string): string {
    return filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  }
}