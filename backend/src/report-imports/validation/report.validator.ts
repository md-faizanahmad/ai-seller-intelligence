import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class ReportValidator {
  validateHeaders(rows: Record<string, string>[]): string[] {
    if (rows.length === 0) {
      throw new BadRequestException('Report contains no data rows.');
    }

    const headers = Object.keys(rows[0]!);

    if (headers.length === 0) {
      throw new BadRequestException('Report contains no column headers.');
    }

    const normalizedHeaders = headers.map((header) =>
      header.trim().toLowerCase(),
    );

    if (normalizedHeaders.some((header) => !header)) {
      throw new BadRequestException('Report contains an empty column header.');
    }

    if (new Set(normalizedHeaders).size !== normalizedHeaders.length) {
      throw new BadRequestException(
        'Report contains duplicate column headers.',
      );
    }

    return headers;
  }
}
