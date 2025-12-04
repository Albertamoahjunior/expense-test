import { Injectable, Logger } from '@nestjs/common';
import { createReadStream, existsSync } from 'fs';
import { join } from 'path';
import { Readable } from 'stream';
import type {
  ReceiptExtractedEvent,
  ReceiptProcessingRequestedEvent,
} from '../../shared/events';

export interface FileStorageInfo {
  storageType: 'local' | 's3';
  storageKey: string;
  storageBucket: string;
  fileName: string;
}

@Injectable()
export class FileStorageService {
  private readonly logger = new Logger(FileStorageService.name);
  private readonly localStorageBasePath: string;

  constructor() {
    // Get base path for local storage from environment or use default
    this.localStorageBasePath =
      process.env.LOCAL_STORAGE_BASE_PATH || './storage';
  }

  /**
   * Get file path or URL based on storage type
   */
  getFileLocation(storageInfo: FileStorageInfo): string {
    if (storageInfo.storageType === 'local') {
      return this.getLocalFilePath(storageInfo);
    } else {
      return this.getS3FileUrl(storageInfo);
    }
  }

  /**
   * Get local file path
   * Structure: {basePath}/{storageBucket}/{storageKey}
   */
  private getLocalFilePath(storageInfo: FileStorageInfo): string {
    const filePath = join(
      this.localStorageBasePath,
      storageInfo.storageBucket,
      storageInfo.storageKey,
    );
    return filePath;
  }

  /**
   * Get S3 file URL
   * Structure: s3://{storageBucket}/{storageKey}
   */
  private getS3FileUrl(storageInfo: FileStorageInfo): string {
    return `s3://${storageInfo.storageBucket}/${storageInfo.storageKey}`;
  }

  /**
   * Get S3 HTTP URL (if you need to access via HTTP)
   */
  getS3HttpUrl(
    storageInfo: FileStorageInfo,
    region?: string,
    usePathStyle?: boolean,
  ): string {
    const regionPart = region || process.env.AWS_REGION || 'us-east-1';
    if (usePathStyle) {
      return `https://s3.${regionPart}.amazonaws.com/${storageInfo.storageBucket}/${storageInfo.storageKey}`;
    } else {
      return `https://${storageInfo.storageBucket}.s3.${regionPart}.amazonaws.com/${storageInfo.storageKey}`;
    }
  }

  /**
   * Check if local file exists
   */
  localFileExists(storageInfo: FileStorageInfo): boolean {
    if (storageInfo.storageType !== 'local') {
      return false;
    }
    const filePath = this.getLocalFilePath(storageInfo);
    return existsSync(filePath);
  }

  /**
   * Get file stream for local files
   */
  getLocalFileStream(storageInfo: FileStorageInfo): Readable | null {
    if (storageInfo.storageType !== 'local') {
      this.logger.warn(
        `Attempted to get local file stream for non-local storage: ${storageInfo.storageType}`,
      );
      return null;
    }

    const filePath = this.getLocalFilePath(storageInfo);
    if (!existsSync(filePath)) {
      this.logger.error(`Local file not found: ${filePath}`);
      return null;
    }

    return createReadStream(filePath);
  }

  /**
   * Extract file storage info from event
   */
  extractStorageInfo(
    event: ReceiptExtractedEvent | ReceiptProcessingRequestedEvent,
  ): FileStorageInfo {
    return {
      storageType: event.storageType,
      storageKey: event.storageKey,
      storageBucket: event.storageBucket,
      fileName: event.fileName,
    };
  }

  /**
   * Get file information for processing
   */
  getFileInfo(event: ReceiptExtractedEvent | ReceiptProcessingRequestedEvent): {
    location: string;
    exists: boolean;
    httpUrl?: string;
  } {
    const storageInfo = this.extractStorageInfo(event);
    const location = this.getFileLocation(storageInfo);
    const exists =
      storageInfo.storageType === 'local'
        ? this.localFileExists(storageInfo)
        : true; // Assume S3 file exists (would need S3 client to verify)

    const result: {
      location: string;
      exists: boolean;
      httpUrl?: string;
    } = {
      location,
      exists,
    };

    if (storageInfo.storageType === 's3') {
      result.httpUrl = this.getS3HttpUrl(storageInfo);
    }

    return result;
  }
}
