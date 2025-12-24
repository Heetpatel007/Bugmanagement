import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

@Injectable()
export class AwsService {
  private s3 = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
  });

  async uploadFile(file: Express.Multer.File, folder: string): Promise<string> {
    if (!file?.buffer) {
      throw new InternalServerErrorException('File buffer is empty. Ensure Multer uses memoryStorage.');
    }

    const key = `${folder}/${randomUUID()}-${file.originalname}`;

    console.log('Uploading file to S3:', {
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      ContentType: file.mimetype,
      Size: file.size,
    });

    try {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET || '',
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
          // ACL removed for maximum compatibility — rely on bucket policy
        }),
      );

      const url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
      console.log('File uploaded successfully:', url);
      return url;

    } catch (error: any) {
      console.error('S3 Upload Error Details:', {
        message: error.message,
        code: error.code,
        statusCode: error.$metadata?.httpStatusCode,
        region: process.env.AWS_REGION,
        bucket: process.env.AWS_S3_BUCKET,
        key: key,
      });
      throw new InternalServerErrorException(`Error uploading to S3: ${error.message}`);
    }
  }

  async deleteFile(fileUrl: string): Promise<void> {
    if (!fileUrl) return;

    const bucketName = process.env.AWS_S3_BUCKET || '';
    const region = process.env.AWS_REGION || 'us-east-1';
    const bucketUrl = `https://${bucketName}.s3.${region}.amazonaws.com/`;

    if (!fileUrl.startsWith(bucketUrl)) {
      console.warn('S3 Delete skipped — URL not matching bucket:', fileUrl);
      return;
    }

    const key = fileUrl.replace(bucketUrl, '');

    try {
      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: bucketName,
          Key: key,
        }),
      );
      console.log(`Deleted S3 file: ${key}`);
    } catch (error: any) {
      console.error('S3 Delete Error:', error);
      throw new InternalServerErrorException('Error deleting from S3');
    }
  }
}
