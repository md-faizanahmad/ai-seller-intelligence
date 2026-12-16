import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReportImportsService } from './report-imports.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import { ReportValidator } from './validators/report.validator.js';
import { AmazonOrdersValidator } from './validators/amazon-orders.validator.js';
import { FlipkartOrdersValidator } from './validators/flipkart-orders.validator.js';

describe('ReportImportsService', () => {
  let service: ReportImportsService;

  const mockPrismaService = {
    reportImport: {
      create: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
  };

  const mockCsvParser = {
    parseFile: vi.fn(),
  };

  const mockExcelParser = {
    parseFile: vi.fn(),
  };

  const mockReportValidator = {
    validateHeaders: vi.fn(),
  };

  const mockAmazonOrdersValidator = {
    validate: vi.fn(),
  };

  const mockFlipkartOrdersValidator = {
    validate: vi.fn(),
  };

  const mockFile = {
    originalname: 'orders.csv',
    buffer: Buffer.from('order-id,sku,quantity\nORD-001,SKU-001,2'),
    mimetype: 'text/csv',
    size: 100,
  } as Express.Multer.File;

  const mockImport = {
    id: 'import-123',
    marketplace: 'AMAZON',
    reportType: 'ORDERS',
    fileName: 'orders.csv',
    status: 'COMPLETED',
    totalRows: 1,
    processedRows: 0,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportImportsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: CsvParser,
          useValue: mockCsvParser,
        },
        {
          provide: ExcelParser,
          useValue: mockExcelParser,
        },
        {
          provide: ReportValidator,
          useValue: mockReportValidator,
        },
        {
          provide: AmazonOrdersValidator,
          useValue: mockAmazonOrdersValidator,
        },
        {
          provide: FlipkartOrdersValidator,
          useValue: mockFlipkartOrdersValidator,
        },
      ],
    }).compile();

    service = module.get<ReportImportsService>(ReportImportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should successfully upload and parse a CSV report', async () => {
    const rows = [
      {
        'order-id': 'ORD-001',
        sku: 'SKU-001',
        quantity: '2',
      },
    ];

    mockPrismaService.reportImport.create.mockResolvedValue({
      id: 'import-123',
    });

    mockCsvParser.parseFile.mockReturnValue(rows);
    mockReportValidator.validateHeaders.mockReturnValue([
      'order-id',
      'sku',
      'quantity',
    ]);

    mockPrismaService.reportImport.update.mockResolvedValue(mockImport);

    const result = await service.create(
      'user-123',
      {
        marketplace: 'AMAZON',
        reportType: 'ORDERS',
      },
      mockFile,
    );

    expect(mockCsvParser.parseFile).toHaveBeenCalled();
    expect(mockReportValidator.validateHeaders).toHaveBeenCalledWith(rows);
    expect(mockAmazonOrdersValidator.validate).toHaveBeenCalled();

    expect(result).toEqual({
      message: 'Report uploaded and validated successfully.',
      data: mockImport,
      headers: ['order-id', 'sku', 'quantity'],
      preview: rows,
    });
  });

  it('should validate Flipkart Orders reports', async () => {
    const rows = [
      {
        'order id': 'ORD-001',
        'seller sku': 'SKU-001',
        quantity: '2',
      },
    ];

    mockPrismaService.reportImport.create.mockResolvedValue({
      id: 'import-123',
    });

    mockCsvParser.parseFile.mockReturnValue(rows);
    mockReportValidator.validateHeaders.mockReturnValue([
      'order id',
      'seller sku',
      'quantity',
    ]);

    mockPrismaService.reportImport.update.mockResolvedValue({
      ...mockImport,
      marketplace: 'FLIPKART',
    });

    await service.create(
      'user-123',
      {
        marketplace: 'FLIPKART',
        reportType: 'ORDERS',
      },
      mockFile,
    );

    expect(mockFlipkartOrdersValidator.validate).toHaveBeenCalled();
    expect(mockAmazonOrdersValidator.validate).not.toHaveBeenCalled();
  });

  it('should parse Excel reports using ExcelParser', async () => {
    const excelFile = {
      ...mockFile,
      originalname: 'orders.xlsx',
    } as Express.Multer.File;

    const rows = [
      {
        'order-id': 'ORD-001',
        sku: 'SKU-001',
      },
    ];

    mockPrismaService.reportImport.create.mockResolvedValue({
      id: 'import-123',
    });

    mockExcelParser.parseFile.mockReturnValue(rows);
    mockReportValidator.validateHeaders.mockReturnValue(['order-id', 'sku']);

    mockPrismaService.reportImport.update.mockResolvedValue(mockImport);

    await service.create(
      'user-123',
      {
        marketplace: 'AMAZON',
        reportType: 'OTHER',
      },
      excelFile,
    );

    expect(mockExcelParser.parseFile).toHaveBeenCalled();
    expect(mockCsvParser.parseFile).not.toHaveBeenCalled();
  });

  it('should mark the report as FAILED when parsing fails', async () => {
    mockPrismaService.reportImport.create.mockResolvedValue({
      id: 'import-123',
    });

    mockCsvParser.parseFile.mockImplementation(() => {
      throw new Error('Invalid CSV file');
    });

    mockPrismaService.reportImport.update.mockResolvedValue({});

    await expect(
      service.create(
        'user-123',
        {
          marketplace: 'AMAZON',
          reportType: 'ORDERS',
        },
        mockFile,
      ),
    ).rejects.toThrow('Invalid CSV file');

    expect(mockPrismaService.reportImport.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'import-123' },
        data: expect.objectContaining({
          status: 'FAILED',
          errorMessage: 'Invalid CSV file',
        }),
      }),
    );
  });

  it('should mark the report as FAILED when validation fails', async () => {
    mockPrismaService.reportImport.create.mockResolvedValue({
      id: 'import-123',
    });

    mockCsvParser.parseFile.mockReturnValue([{ sku: 'SKU-001' }]);

    mockReportValidator.validateHeaders.mockReturnValue(['sku']);

    mockAmazonOrdersValidator.validate.mockImplementation(() => {
      throw new Error('Invalid Amazon orders report format.');
    });

    mockPrismaService.reportImport.update.mockResolvedValue({});

    await expect(
      service.create(
        'user-123',
        {
          marketplace: 'AMAZON',
          reportType: 'ORDERS',
        },
        mockFile,
      ),
    ).rejects.toThrow('Invalid Amazon orders report format.');

    expect(mockPrismaService.reportImport.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'FAILED',
        }),
      }),
    );
  });

  it('should throw an internal server error when database creation fails', async () => {
    mockPrismaService.reportImport.create.mockRejectedValue(
      new Error('Database unavailable'),
    );

    await expect(
      service.create(
        'user-123',
        {
          marketplace: 'AMAZON',
          reportType: 'ORDERS',
        },
        mockFile,
      ),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
