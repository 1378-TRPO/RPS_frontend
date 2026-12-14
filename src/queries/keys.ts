export const queryKeys = {
    me: ['auth', 'me'] as const,
    profile: ['users', 'me'] as const,
    vehicles: ['users', 'me', 'vehicles'] as const,
    services: ['services'] as const,
    managerServices: ['manager', 'services'] as const,
    myBookings: ['bookings', 'me'] as const,
    myInvoices: ['invoices', 'me'] as const,
    bookingSlots: (serviceId: string, date: string) => ['booking-slots', serviceId, date] as const,
    managerBookingsRoot: ['manager', 'bookings'] as const,
    managerBookings: (date: string, status: string) =>
        ['manager', 'bookings', date, status] as const,
    managerMechanics: ['manager', 'bookings', 'mechanics'] as const,
    managerWorkload: (date: string) => ['manager', 'workload', date] as const,
    mechanicWorkOrdersRoot: ['mechanic', 'work-orders'] as const,
    mechanicWorkOrders: (date: string) => ['mechanic', 'work-orders', date] as const,
};
