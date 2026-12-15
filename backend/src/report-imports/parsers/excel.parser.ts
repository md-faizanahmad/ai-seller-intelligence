import { BadRequestException, Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';

@Injectable()
export class ExcelParser {
  parseFile(buffer: Buffer): Record<string, string>[] {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException('The Excel file is empty.');
    }

    try {
      const workbook = XLSX.read(buffer, {
        type: 'buffer',
        cellDates: true,
      });

      const firstSheetName = workbook.SheetNames[0];

      if (!firstSheetName) {
        throw new BadRequestException('The Excel file contains no worksheets.');
      }

      const worksheet = workbook.Sheets[firstSheetName];

      if (!worksheet) {
        throw new BadRequestException(
          'The Excel worksheet could not be loaded.',
        );
      }

      const records = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        worksheet,
        {
          defval: '',
          raw: false,
          blankrows: false,
        },
      );

      if (records.length === 0) {
        throw new BadRequestException(
          'The Excel worksheet contains no data rows.',
        );
      }

      return records.map((record) =>
        Object.fromEntries(
          Object.entries(record).map(([key, value]) => [
            key.trim(),
            value instanceof Date ? value.toISOString() : String(value).trim(),
          ]),
        ),
      );
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        'Unable to parse Excel file. Please check its format.',
      );
    }
  }
}
