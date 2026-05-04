import { Module } from '@nestjs/common';
import { ErrorDetectionService } from './error-detection.service';

@Module({
  providers: [ErrorDetectionService],
  exports: [ErrorDetectionService],
})
export class ErrorDetectionModule {}
