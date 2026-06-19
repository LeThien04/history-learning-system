import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

const UPLOAD_ROOT = join(process.cwd(), 'uploads');

function safeFilename(originalName: string) {
  const ext = extname(originalName).toLowerCase();
  const base = originalName
    .replace(ext, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 80);
  return `${Date.now()}-${Math.round(Math.random() * 1e9)}-${base || 'upload'}${ext}`;
}

@Controller('upload')
@UseGuards(JwtAuthGuard, AdminGuard)
export class UploadController {
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, file, cb) => {
          const folder = file.mimetype.startsWith('video/') ? 'videos' : 'images';
          const destination = join(UPLOAD_ROOT, folder);
          if (!existsSync(destination)) mkdirSync(destination, { recursive: true });
          cb(null, destination);
        },
        filename: (_req, file, cb) => cb(null, safeFilename(file.originalname)),
      }),
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/') && !file.mimetype.startsWith('video/')) {
          return cb(new BadRequestException('Chỉ hỗ trợ upload file hình ảnh hoặc video'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 100 * 1024 * 1024,
      },
    }),
  )
  upload(@UploadedFile() file: any, @Request() req: any) {
    if (!file) throw new BadRequestException('Không tìm thấy file upload');

    const type = file.mimetype.startsWith('video/') ? 'video' : 'image';
    const publicPath = `/uploads/${type === 'video' ? 'videos' : 'images'}/${file.filename}`;
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    return {
      url: `${baseUrl}${publicPath}`,
      path: publicPath,
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      type,
    };
  }
}
