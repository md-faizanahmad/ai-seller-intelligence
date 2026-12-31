import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
// import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { extname, isAbsolute, join, relative, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

@Injectable()
export class FileStorageService {
  private readonly uploadRoot = join(process.cwd(), 'uploads');

  private readonly allowedExtensions = ['.csv', '.xls', '.xlsx'];

  private readonly maxFileSize = 10 * 1024 * 1024;

  async save(
    buffer: Buffer,
    originalName: string,
  ): Promise<{ storageKey: string }> {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException('The uploaded file is empty.');
    }

    if (buffer.length > this.maxFileSize) {
      throw new BadRequestException('File size must not exceed 10 MB.');
    }

    const extension = extname(originalName).toLowerCase();

    if (!this.allowedExtensions.includes(extension)) {
      throw new BadRequestException(
        'Only CSV, XLS, and XLSX files are supported.',
      );
    }

    const storageKey = `reports/${randomUUID()}${extension}`;
    const filePath = this.resolveStoragePath(storageKey);

    try {
      await mkdir(join(this.uploadRoot, 'reports'), {
        recursive: true,
      });

      await writeFile(filePath, buffer, {
        flag: 'wx',
      });

      return { storageKey };
    } catch {
      throw new InternalServerErrorException(
        'Unable to store the uploaded file.',
      );
    }
  }

  async read(storageKey: string): Promise<Buffer> {
    const filePath = this.resolveStoragePath(storageKey);

    try {
      return await readFile(filePath);
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        throw new NotFoundException('Stored report file not found.');
      }

      throw new InternalServerErrorException(
        'Unable to read the stored report file.',
      );
    }
  }

  async delete(storageKey: string): Promise<void> {
    const filePath = this.resolveStoragePath(storageKey);

    try {
      await unlink(filePath);
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return;
      }

      throw new InternalServerErrorException(
        'Unable to delete the stored report file.',
      );
    }
  }
  async deleteAll(storageKeys: string[]): Promise<void> {
    await Promise.all(storageKeys.map((storageKey) => this.delete(storageKey)));
  }

  private resolveStoragePath(storageKey: string): string {
    if (!storageKey || isAbsolute(storageKey) || storageKey.includes('\\')) {
      throw new BadRequestException('Invalid storage key.');
    }

    const root = resolve(this.uploadRoot);
    const filePath = resolve(root, storageKey);
    const relativePath = relative(root, filePath);

    if (
      !relativePath ||
      relativePath.startsWith('..') ||
      isAbsolute(relativePath)
    ) {
      throw new BadRequestException('Invalid storage key.');
    }

    return filePath;
  }
}
