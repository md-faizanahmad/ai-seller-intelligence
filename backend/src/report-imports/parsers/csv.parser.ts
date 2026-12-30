import { BadRequestException, Injectable } from '@nestjs/common';
import { parse } from 'csv-parse/sync';

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
}

@Injectable()
export class CsvParser {
  parseFile(buffer: Buffer): ParsedCsv {
    if (!buffer?.length) {
      throw new BadRequestException('The CSV file is empty.');
    }

    try {
      const records = parse(buffer.toString('utf8'), {
        bom: true,
        columns: false,
        skip_empty_lines: false,
        trim: false,
        relax_column_count: true,
        skip_records_with_empty_values: false,
      }) as string[][];

      const headers = records[0] ?? [];
      const rows = records.slice(1);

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
