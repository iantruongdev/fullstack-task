import {
	Controller,
	Post,
	Get,
	Body,
	Param,
	UseGuards,
	Request,
  } from '@nestjs/common';
  import { AuthGuard } from '@nestjs/passport';
  import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
  import { UploadService } from '../services/upload.service';
  import { InitUploadDto } from '../dtos/init-upload.dto';
  import { ConfirmPartDto } from '../dtos/confirm-part.dto';
  
  @ApiTags('Upload')
  @Controller('upload')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  export class UploadController {
	constructor(private readonly uploadService: UploadService) {}
  
	@Post('init')
	@ApiOperation({ summary: 'Initialize S3 multipart upload' })
	async initUpload(@Request() req, @Body() dto: InitUploadDto) {
	  const playerId = req.user.id || req.user.playerId;
	  return this.uploadService.initUpload(dto, playerId);
	}
  
	@Post('confirm-part')
	@ApiOperation({ summary: 'Confirm a part was uploaded to S3' })
	async confirmPart(@Body() dto: ConfirmPartDto) {
	  return this.uploadService.confirmPartUpload(dto.uploadId, dto.partNumber, dto.etag);
	}
  
	@Post(':id/pause')
	@ApiOperation({ summary: 'Pause an upload' })
	async pauseUpload(@Param('id') id: string) {
	  return this.uploadService.pauseUpload(id);
	}
  
	@Post(':id/resume')
	@ApiOperation({ summary: 'Resume a paused upload' })
	async resumeUpload(@Param('id') id: string) {
	  return this.uploadService.resumeUpload(id);
	}
  
	@Post(':id/cancel')
	@ApiOperation({ summary: 'Cancel an upload' })
	async cancelUpload(@Param('id') id: string) {
	  return this.uploadService.cancelUpload(id);
	}
  
	@Get(':id/status')
	@ApiOperation({ summary: 'Get upload status' })
	async getStatus(@Param('id') id: string) {
	  return this.uploadService.getUploadStatus(id);
	}
  
	@Get()
	@ApiOperation({ summary: 'Get user uploads' })
	async getUserUploads(@Request() req) {
	  const playerId = req.user.id || req.user.playerId;
	  return this.uploadService.getUserUploads(playerId);
	}
  }