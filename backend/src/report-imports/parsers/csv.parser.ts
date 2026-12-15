import { BadRequestException, Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';

@Injectable()
export class CsvParser {
  parseFile(buffer: Buffer): Record<string, string>[] {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException('The CSV file is empty.');
    }

    try {
      const content = buffer.toString('utf8').replace(/^\uFEFF/, '');

      const records = parse(content, {
        bom: true,
        columns: (headers: string[]) => {
          const trimmedHeaders = headers.map((header) => header.trim());
          const normalizedHeaders = trimmedHeaders.map((header) =>
            header.toLowerCase(),
          );

          if (trimmedHeaders.some((header) => !header)) {
            throw new BadRequestException(
              'The CSV file contains an empty column header.',
            );
          }

          if (new Set(normalizedHeaders).size !== normalizedHeaders.length) {
            throw new BadRequestException(
              'The CSV file contains duplicate column headers.',
            );
          }

          return trimmedHeaders;
        },
        skip_empty_lines: true,
        trim: true,
        relax_column_count: false,
      }) as Record<string, string>[];

      if (records.length === 0) {
        throw new BadRequestException('The CSV file contains no data rows.');
      }

      return records;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        'Unable to parse CSV file. Please check its format.',
      );
    }
  }
}
