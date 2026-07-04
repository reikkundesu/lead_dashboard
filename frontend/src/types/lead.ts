export type SortBy =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'vehicleOfInterest'
  | 'dateReceived'
  | 'createdAt'
  | 'status'
  | 'source';

export type SortOrder = 'asc' | 'desc';

export type Source = {
  id: string;
  name: string;
};

export type Status = {
  id: string;
  name: LeadStatusName | string;
  sortOrder: number;
};

export type LeadStatusName = 'New' | 'Contacted' | 'Qualified' | 'Follow-Up' | 'Lost';

export type LeadHistoryItem = {
  id: string;
  changedAt: string;
  note?: string | null;
  fromStatus?: Status | null;
  toStatus: Status;
};

export type Lead = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  vehicleOfInterest: string;
  dateReceived: string;
  createdAt: string;
  updatedAt: string;
  source: Source;
  status: Status;
  statusHistory?: LeadHistoryItem[];
};

export type LeadPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  vehicleOfInterest: string;
  source: string;
  status?: string;
  dateReceived: string;
};

export type LeadsResponse = {
  data: Lead[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type Metadata = {
  statuses: Status[];
  sources: Source[];
  counts: Array<{ status: string; count: number }>;
};
