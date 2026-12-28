import { BadRequestException, Injectable } from '@nestjs/common';
import type { ParsedFile } from '../parsers/parsed-file.interface.js';

@Injectable()
export class ReportValidator {
  validate(parsedFile: ParsedFile): void {
    const { headers, rows } = parsedFile;

    if (!headers.length) {
      throw new BadRequestException('Report contains no column headers.');
    }

    if (headers.some((header) => !header.trim())) {
      throw new BadRequestException('Report contains an empty column header.');
    }

    if (!rows.length) {
      throw new BadRequestException('Report contains no data rows.');
    }

    for (const [index, row] of rows.entries()) {
      if (row.length !== headers.length) {
        throw new BadRequestException(
          `Invalid column count at row ${index + 2}.`,
        );
      }
    }
  }
}
