import { apiClient } from '@/lib/api/api-client';
import type {
  CustomerLocationParams,
  CustomerLocationResponse,
} from './customer-location.types';

export const customerLocationService = {
  getCustomerLocation(params?: CustomerLocationParams) {
    const period = params?.period ?? '30d';

    return apiClient.get<CustomerLocationResponse>(
      `/analytics/customer-location?period=${period}`,
    );
  },
};
