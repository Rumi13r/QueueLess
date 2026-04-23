export interface Timeslot {
  id: string;
  serviceId: string;
  startTime: Date;
  endTime: Date;
  maxCapacity: number;
  currentBookings: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  bookedUserIds: string[];
}

export interface TimeslotCreateInput {
  serviceId: string;
  startTime: Date;
  endTime: Date;
  maxCapacity: number;
}

export interface TimeslotFilter {
  serviceId?: string;
  isActive?: boolean;
  startDate?: Date;
  endDate?: Date;
}
