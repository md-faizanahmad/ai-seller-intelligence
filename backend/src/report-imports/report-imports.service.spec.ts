import { InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Marketplace } from '@prisma/client';

import { ReportImportsService } from './report-imports.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CsvParser } from './parsers/csv.parser.js';
import { ExcelParser } from './parsers/excel.parser.js';
import { ReportValidator } from './validators/report.validator.js';
import { AmazonOrdersValidator } from './validators/amazon-orders.validator.js';
import { FlipkartOrdersValidator } from './validators/flipkart-orders.validator.js';
import { MeeshoOrdersValidator } from './validators/meesho-orders.validator.js';
import { AmazonExpensesValidator } from './validators/amazon-expenses.validator.js';
import { FlipkartExpensesValidator } from './validators/flipkart-expenses.validator.js';
import { MeeshoExpensesValidator } from './validators/meesho-expenses.validator.js';
import { FileStorageService } from './storage/file-storage.service.js';

import { AmazonMapper } from './mappers/amazon.mapper.js';
import { FlipkartMapper } from './mappers/flipkart.mapper.js';
import { MeeshoMapper } from './mappers/meesho.mapper.js';
import { OrderGroupMapper } from './mappers/order-group.mapper.js';
import { AmazonExpenseMapper } from './mappers/amazon-expense.mapper.js';
import { FlipkartExpenseMapper } from './mappers/flipkart-expense.mapper.js';
import { MeeshoExpenseMapper } from './mappers/meesho-expense.mapper.js';
import { ExpenseGroupMapper } from './mappers/expense-group.mapper.js';

import { OrderImportService } from './services/order-import.service.js';
import { ExpenseImportService } from './services/expense-import.service.js';

describe('ReportImportsService', () => {
  let service: ReportImportsService;

  const storageKey = 'reports/test-report.csv';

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

  const mockMeeshoOrdersValidator = {
    validate: vi.fn(),
  };

  const mockAmazonExpensesValidator = {
    validate: vi.fn(),
  };

  const mockFlipkartExpensesValidator = {
    validate: vi.fn(),
  };

  const mockMeeshoExpensesValidator = {
    validate: vi.fn(),
  };

  const mockFileStorage = {
    save: vi.fn(),
    read: vi.fn(),
    delete: vi.fn(),
  };

  const mockAmazonMapper = {
    mapRows: vi.fn(),
  };

  const mockFlipkartMapper = {
    mapRows: vi.fn(),
  };

  const mockMeeshoMapper = {
    mapRows: vi.fn(),
  };

  const mockOrderGroupMapper = {
    groupRows: vi.fn(),
  };

  const mockOrderImportService = {
    importOrders: vi.fn(),
  };

  const mockAmazonExpenseMapper = {
    mapRows: vi.fn(),
  };

  const mockFlipkartExpenseMapper = {
    mapRows: vi.fn(),
  };

  const mockMeeshoExpenseMapper = {
    mapRows: vi.fn(),
  };

  const mockExpenseGroupMapper = {
    groupRows: vi.fn(),
  };

  const mockExpenseImportService = {
    importExpenses: vi.fn(),
  };

  const mockFile = {
    fieldname: 'file',
    originalname: 'orders.csv',
    encoding: '7bit',
    mimetype: 'text/csv',
    buffer: Buffer.from('order-id,sku,quantity\nORD-001,SKU-001,2'),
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

  const mockOrderResult = {
    importedOrders: 0,
    importedItems: 0,
    skippedOrders: 0,
    unmatchedSkus: [],
    duplicateOrders: [],
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    mockFileStorage.save.mockResolvedValue({ storageKey });
    mockFileStorage.read.mockResolvedValue(mockFile.buffer);
    mockFileStorage.delete.mockResolvedValue(undefined);

    mockAmazonMapper.mapRows.mockReturnValue([]);
    mockFlipkartMapper.mapRows.mockReturnValue([]);
    mockMeeshoMapper.mapRows.mockReturnValue([]);

    mockOrderGroupMapper.groupRows.mockReturnValue([]);
    mockOrderImportService.importOrders.mockResolvedValue(mockOrderResult);

    mockAmazonExpenseMapper.mapRows.mockReturnValue([]);
    mockFlipkartExpenseMapper.mapRows.mockReturnValue([]);
    mockMeeshoExpenseMapper.mapRows.mockReturnValue([]);

    mockExpenseGroupMapper.groupRows.mockReturnValue([]);

    mockExpenseImportService.importExpenses.mockResolvedValue({
      importedExpenses: 0,
      skippedExpenses: 0,
      unmatchedSkus: [],
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportImportsService,

        { provide: PrismaService, useValue: mockPrismaService },
        { provide: CsvParser, useValue: mockCsvParser },
        { provide: ExcelParser, useValue: mockExcelParser },
        { provide: ReportValidator, useValue: mockReportValidator },

        {
          provide: AmazonOrdersValidator,
          useValue: mockAmazonOrdersValidator,
        },
        {
          provide: FlipkartOrdersValidator,
          useValue: mockFlipkartOrdersValidator,
        },
        {
          provide: MeeshoOrdersValidator,
          useValue: mockMeeshoOrdersValidator,
        },

        {
          provide: AmazonExpensesValidator,
          useValue: mockAmazonExpensesValidator,
        },
        {
          provide: FlipkartExpensesValidator,
          useValue: mockFlipkartExpensesValidator,
        },
        {
          provide: MeeshoExpensesValidator,
          useValue: mockMeeshoExpensesValidator,
        },

        { provide: FileStorageService, useValue: mockFileStorage },

        { provide: AmazonMapper, useValue: mockAmazonMapper },
        { provide: FlipkartMapper, useValue: mockFlipkartMapper },
        { provide: MeeshoMapper, useValue: mockMeeshoMapper },

        { provide: OrderGroupMapper, useValue: mockOrderGroupMapper },
        { provide: OrderImportService, useValue: mockOrderImportService },

        {
          provide: AmazonExpenseMapper,
          useValue: mockAmazonExpenseMapper,
        },
        {
          provide: FlipkartExpenseMapper,
          useValue: mockFlipkartExpenseMapper,
        },
        {
          provide: MeeshoExpenseMapper,
          useValue: mockMeeshoExpenseMapper,
        },

        { provide: ExpenseGroupMapper, useValue: mockExpenseGroupMapper },
        { provide: ExpenseImportService, useValue: mockExpenseImportService },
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
        marketplace: Marketplace.AMAZON,
        reportType: 'ORDERS',
      },
      mockFile,
    );

    expect(mockFileStorage.save).toHaveBeenCalledWith(
      mockFile.buffer,
      mockFile.originalname,
    );

    expect(mockPrismaService.reportImport.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          storageKey,
          status: 'PROCESSING',
        }),
      }),
    );

    expect(mockCsvParser.parseFile).toHaveBeenCalledWith(mockFile.buffer);
    expect(mockReportValidator.validateHeaders).toHaveBeenCalledWith(rows);
    expect(mockAmazonOrdersValidator.validate).toHaveBeenCalled();

    expect(result).toEqual({
      message: 'Amazon orders processed successfully.',
      data: mockImport,
      headers: ['order-id', 'sku', 'quantity'],
      preview: rows,
      importResult: mockOrderResult,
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
      marketplace: Marketplace.FLIPKART,
    });

    await service.create(
      'user-123',
      {
        marketplace: Marketplace.FLIPKART,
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
      mimetype:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    } as Express.Multer.File;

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

    mockExcelParser.parseFile.mockReturnValue(rows);

    mockReportValidator.validateHeaders.mockReturnValue([
      'order-id',
      'sku',
      'quantity',
    ]);

    mockPrismaService.reportImport.update.mockResolvedValue(mockImport);

    await service.create(
      'user-123',
      {
        marketplace: Marketplace.AMAZON,
        reportType: 'ORDERS',
      },
      excelFile,
    );

    expect(mockFileStorage.save).toHaveBeenCalledWith(
      excelFile.buffer,
      excelFile.originalname,
    );

    expect(mockExcelParser.parseFile).toHaveBeenCalledWith(excelFile.buffer);
    expect(mockCsvParser.parseFile).not.toHaveBeenCalled();
    expect(mockAmazonOrdersValidator.validate).toHaveBeenCalled();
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
          marketplace: Marketplace.AMAZON,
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

    expect(mockFileStorage.delete).not.toHaveBeenCalled();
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
          marketplace: Marketplace.AMAZON,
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

  it('should delete the stored file when database creation fails', async () => {
    mockPrismaService.reportImport.create.mockRejectedValue(
      new Error('Database unavailable'),
    );

    await expect(
      service.create(
        'user-123',
        {
          marketplace: Marketplace.AMAZON,
          reportType: 'ORDERS',
        },
        mockFile,
      ),
    ).rejects.toThrow(InternalServerErrorException);

    expect(mockFileStorage.save).toHaveBeenCalled();
    expect(mockFileStorage.delete).toHaveBeenCalledWith(storageKey);
  });

  it('should read the stored file when generating a preview', async () => {
    const rows = [
      {
        'order-id': 'ORD-001',
        sku: 'SKU-001',
      },
    ];

    mockPrismaService.reportImport.findFirst.mockResolvedValue({
      id: 'import-123',
      storageKey,
      status: 'COMPLETED',
      totalRows: 1,
      fileName: 'orders.csv',
    });

    mockCsvParser.parseFile.mockReturnValue(rows);

    const result = await service.findPreview('user-123', 'import-123');

    expect(mockFileStorage.read).toHaveBeenCalledWith(storageKey);
    expect(mockCsvParser.parseFile).toHaveBeenCalledWith(mockFile.buffer);

    expect(result).toEqual({
      reportImportId: 'import-123',
      status: 'COMPLETED',
      totalRows: 1,
      previewRows: rows,
    });
  });

  it('should delete the database record and stored file', async () => {
    mockPrismaService.reportImport.findFirst.mockResolvedValue({
      id: 'import-123',
      storageKey,
    });

    mockPrismaService.reportImport.delete.mockResolvedValue({
      id: 'import-123',
    });

    const result = await service.remove('user-123', 'import-123');

    expect(mockPrismaService.reportImport.delete).toHaveBeenCalledWith({
      where: { id: 'import-123' },
    });

    expect(mockFileStorage.delete).toHaveBeenCalledWith(storageKey);

    expect(result).toEqual({
      message: 'Report import deleted successfully.',
    });
  });
});
