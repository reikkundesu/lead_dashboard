export const mockStatus = {
  id: "status-new",
  name: "New",
  sortOrder: 1,
  createdAt: new Date("2024-01-01T00:00:00.000Z"),
  updatedAt: new Date("2024-01-01T00:00:00.000Z"),
};

export const mockSource = {
  id: "source-website",
  name: "Website",
  createdAt: new Date("2024-01-01T00:00:00.000Z"),
  updatedAt: new Date("2024-01-01T00:00:00.000Z"),
};

export const mockLead = {
  id: "lead-1",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@gmail.com",
  phone: "555-1000",
  vehicleOfInterest: "2024 Toyota Camry",
  dateReceived: new Date("2024-11-15T09:00:00.000Z"),
  createdAt: new Date("2024-11-15T09:00:00.000Z"),
  updatedAt: new Date("2024-11-15T09:00:00.000Z"),
  source: mockSource,
  status: mockStatus,
  statusHistory: [
    {
      id: "history-1",
      changedAt: new Date("2024-11-15T09:00:00.000Z"),
      note: "Lead created",
      fromStatus: null,
      toStatus: mockStatus,
    },
  ],
};
