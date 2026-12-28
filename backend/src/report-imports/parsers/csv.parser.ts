import { BadRequestException, Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
}

@Injectable()
export class CsvParser {
  parseFile(buffer: Buffer): ParsedCsv {
    if (!buffer?.length) {
      throw new BadRequestException('The CSV file is empty.');
    }

    try {
      const content = buffer.toString('utf8');

      const records = parse(content, {
        bom: true,
        columns: false,
        skip_empty_lines: true,
        trim: false,
        relax_column_count: false,
        skip_records_with_empty_values: false,
      }) as string[][];

      if (records.length < 2) {
        throw new BadRequestException(
          'The CSV file must contain headers and at least one data row.',
        );
      }

      const headers = records[0];

      if (!headers || headers.length === 0) {
        throw new BadRequestException('CSV headers are missing.');
      }

      if (headers.some((header) => !header.trim())) {
        throw new BadRequestException(
          'The CSV file contains an empty column header.',
        );
      }

      const rows = records.slice(1).map((record, index) => {
        if (record.length !== headers.length) {
          throw new BadRequestException(
            `Invalid column count at CSV row ${index + 2}.`,
          );
        }

        return record.reduce<Record<string, string>>(
          (row, value, columnIndex) => {
            const header = headers[columnIndex]!;

            // Preserve duplicate headers without overwriting values.
            const key = headers.slice(0, columnIndex).includes(header)
              ? `${header}__${columnIndex}`
              : header;

            row[key] = value;
            return row;
          },
          {},
        );
      });

      return {
        headers,
        rows,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        'Unable to parse CSV file. Please check its format and encoding.',
      );
    }
  }
}
