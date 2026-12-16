import { BadRequestException, NotFoundException } from '@nestjs/common';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FileStorageService } from './file-storage.service.js';

describe('FileStorageService', () => {
  let storage: FileStorageService;
  let temporaryDirectory: string;
  let originalWorkingDirectory: string;

  beforeEach(async () => {
    originalWorkingDirectory = process.cwd();

    temporaryDirectory = await mkdtemp(join(tmpdir(), 'report-storage-test-'));

    process.chdir(temporaryDirectory);

    storage = new FileStorageService();
  });

  afterEach(async () => {
    process.chdir(originalWorkingDirectory);

    await rm(temporaryDirectory, {
      recursive: true,
      force: true,
    });
  });

  const validBuffer = Buffer.from('order-id,sku,quantity\nORD-001,SKU-001,2');

  it.each(['.csv', '.xls', '.xlsx'])(
    'should save a %s file',
    async (extension) => {
      const result = await storage.save(validBuffer, `orders${extension}`);

      expect(result.storageKey).toMatch(
        new RegExp(`^reports/.+\\${extension}$`),
      );

      const savedFile = await readFile(
        join(temporaryDirectory, 'uploads', result.storageKey),
      );

      expect(savedFile).toEqual(validBuffer);
    },
  );

  it('should generate unique storage keys', async () => {
    const first = await storage.save(validBuffer, 'orders.csv');
    const second = await storage.save(validBuffer, 'orders.csv');

    expect(first.storageKey).not.toBe(second.storageKey);
  });

  it('should reject an empty file', async () => {
    await expect(storage.save(Buffer.alloc(0), 'orders.csv')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should reject unsupported file extensions', async () => {
    await expect(storage.save(validBuffer, 'orders.pdf')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should reject files larger than 10 MB', async () => {
    const largeBuffer = Buffer.alloc(10 * 1024 * 1024 + 1);

    await expect(storage.save(largeBuffer, 'orders.csv')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should read an existing file', async () => {
    const { storageKey } = await storage.save(validBuffer, 'orders.csv');

    const result = await storage.read(storageKey);

    expect(result).toEqual(validBuffer);
  });

  it('should throw NotFoundException when reading a missing file', async () => {
    await expect(storage.read('reports/missing.csv')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should delete an existing file', async () => {
    const { storageKey } = await storage.save(validBuffer, 'orders.csv');

    const filePath = join(temporaryDirectory, 'uploads', storageKey);

    await storage.delete(storageKey);

    await expect(stat(filePath)).rejects.toThrow();
  });

  it('should not fail when deleting a missing file', async () => {
    await expect(
      storage.delete('reports/missing.csv'),
    ).resolves.toBeUndefined();
  });

  it('should reject path traversal attempts when reading', async () => {
    await expect(storage.read('../outside.csv')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should reject absolute paths', async () => {
    await expect(
      storage.read(join(temporaryDirectory, 'outside.csv')),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject path traversal attempts when deleting', async () => {
    await expect(storage.delete('../outside.csv')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should reject Windows-style path traversal attempts', async () => {
    await expect(storage.read('reports\\..\\outside.csv')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should reject an empty storage key', async () => {
    await expect(storage.read('')).rejects.toThrow(BadRequestException);
  });
  it('should reject directory storage keys', async () => {
    await expect(storage.read('reports')).rejects.toThrow(NotFoundException);
  });

  it('should not create a file outside the storage directory', async () => {
    const outsidePath = join(temporaryDirectory, 'outside.csv');

    await writeFile(outsidePath, validBuffer);

    await expect(storage.read('../outside.csv')).rejects.toThrow(
      BadRequestException,
    );

    expect(await readFile(outsidePath)).toEqual(validBuffer);
  });
});
