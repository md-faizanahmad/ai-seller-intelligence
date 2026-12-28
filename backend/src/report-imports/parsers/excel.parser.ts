import { BadRequestException, Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';

export interface ParsedFile {
  headers: string[];
  rows: string[][];
}

@Injectable()
export class ExcelParser {
  parseFile(buffer: Buffer): ParsedFile {
    if (!buffer?.length) {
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

      const records = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
        header: 1,
        defval: '',
        raw: false,
        blankrows: false,
      });

      if (records.length < 2) {
        throw new BadRequestException(
          'The Excel worksheet must contain headers and at least one data row.',
        );
      }

      const headers = records[0]!.map((value) =>
        value instanceof Date ? value.toISOString() : String(value),
      );

      if (headers.some((header) => !header.trim())) {
        throw new BadRequestException(
          'The Excel worksheet contains an empty column header.',
        );
      }

      const rows = records.slice(1).map((record, index) => {
        if (record.length !== headers.length) {
          throw new BadRequestException(
            `Invalid column count at Excel row ${index + 2}.`,
          );
        }

        return record.map((value) =>
          value instanceof Date ? value.toISOString() : String(value),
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
        'Unable to parse Excel file. Please check its format.',
      );
    }
  }
}
