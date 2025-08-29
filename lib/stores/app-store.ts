import { create } from 'zustand';
import { AppState, Complaint, Worker, WorkerAssignment, ComplaintTimelineEvent } from '../types';

// Mock data
const mockWorkers: Worker[] = [
  {
    id: 'w1',
    name: 'Mike Johnson',
    email: 'mike@techfix.com',
    phone: '+1-555-0101',
    serviceArea: 'North District',
    specialties: ['Refrigerator', 'Washing Machine'],
    rating: 4.8,
    availability: true,
    location: {
      latitude: 40.7128,
      longitude: -74.0060,
      address: '123 Service St, North District',
    },
  },
  {
    id: 'w2',
    name: 'Sarah Davis',
    email: 'sarah@quickfix.com',
    phone: '+1-555-0102',
    serviceArea: 'South District',
    specialties: ['Air Conditioner', 'Microwave'],
    rating: 4.9,
    availability: true,
    location: {
      latitude: 40.7589,
      longitude: -73.9851,
      address: '456 Repair Ave, South District',
    },
  },
  {
    id: 'w3',
    name: 'Robert Chen',
    email: 'robert@homecare.com',
    phone: '+1-555-0103',
    serviceArea: 'East District',
    specialties: ['Dishwasher', 'Refrigerator', 'Washing Machine'],
    rating: 4.7,
    availability: false,
    location: {
      latitude: 40.7505,
      longitude: -73.9934,
      address: '789 Fix Blvd, East District',
    },
  },
];

const mockComplaints: Complaint[] = [
  {
    id: 'c1',
    customerId: '1',
    customer: {
      name: 'John Customer',
      address: '123 Main St, City',
      phone: '+1-555-1234',
      email: 'customer@example.com',
    },
    product: {
      company: 'Samsung',
      type: 'Refrigerator RT28M3022S8',
      category: 'refrigerator',
    },
    warranty: {
      warrantyId: 'W123456789',
      validityDate: '2025-12-31',
      isVerified: false,
    },
    description: 'Refrigerator is not cooling properly. Temperature seems inconsistent.',
    status: 'pending',
    createdAt: '2025-08-26T10:00:00Z',
    updatedAt: '2025-08-26T10:00:00Z',
    timeline: [
      {
        id: 't1',
        timestamp: '2025-08-26T10:00:00Z',
        type: 'created',
        description: 'Complaint submitted by customer',
        userId: '1',
        userRole: 'customer',
      },
    ],
  },
  {
    id: 'c2',
    customerId: '2',
    customer: {
      name: 'Alice Johnson',
      address: '456 Oak Ave, Downtown',
      phone: '+1-555-2345',
      email: 'alice@example.com',
    },
    product: {
      company: 'LG',
      type: 'Washing Machine F4V5VYP2T',
      category: 'washing-machine',
    },
    warranty: {
      warrantyId: 'W987654321',
      validityDate: '2025-06-30',
      isVerified: true,
    },
    description: 'Washing machine making loud noises during spin cycle.',
    status: 'assigned-to-oem',
    assignedOemId: 'oem-lg',
    createdAt: '2025-08-25T14:30:00Z',
    updatedAt: '2025-08-26T09:15:00Z',
    timeline: [
      {
        id: 't2',
        timestamp: '2025-08-25T14:30:00Z',
        type: 'created',
        description: 'Complaint submitted by customer',
        userId: '2',
        userRole: 'customer',
      },
      {
        id: 't3',
        timestamp: '2025-08-26T09:15:00Z',
        type: 'verified',
        description: 'Complaint verified and assigned to LG OEM',
        userId: 'admin-1',
        userRole: 'admin',
      },
    ],
  },
  {
    id: 'c3',
    customerId: '3',
    customer: {
      name: 'Bob Smith',
      address: '789 Pine St, Uptown',
      phone: '+1-555-3456',
      email: 'bob@example.com',
    },
    product: {
      company: 'Whirlpool',
      type: 'AC 1.5T Copper',
      category: 'air-conditioner',
    },
    warranty: {
      warrantyId: 'W555666777',
      validityDate: '2026-03-15',
      isVerified: true,
    },
    description: 'Air conditioner not cooling effectively, warm air coming out.',
    status: 'assigned-to-worker',
    assignedOemId: 'oem-whirlpool',
    assignedWorkerId: 'w2',
    happyCode: 'HC789ABC',
    createdAt: '2025-08-24T16:45:00Z',
    updatedAt: '2025-08-26T11:30:00Z',
    timeline: [
      {
        id: 't4',
        timestamp: '2025-08-24T16:45:00Z',
        type: 'created',
        description: 'Complaint submitted by customer',
        userId: '3',
        userRole: 'customer',
      },
      {
        id: 't5',
        timestamp: '2025-08-25T10:20:00Z',
        type: 'verified',
        description: 'Complaint verified and assigned to Whirlpool OEM',
        userId: 'admin-1',
        userRole: 'admin',
      },
      {
        id: 't6',
        timestamp: '2025-08-26T11:30:00Z',
        type: 'worker-accepted',
        description: 'Worker Sarah Davis accepted the assignment',
        userId: 'w2',
        userRole: 'worker',
      },
    ],
  },
  {
    id: 'c4',
    customerId: '4',
    customer: {
      name: 'Emma Wilson',
      address: '321 Elm Street, Business District',
      phone: '+1-555-4567',
      email: 'emma.wilson@business.com',
    },
    product: {
      company: 'Samsung',
      type: 'Dishwasher DW80R9950UT',
      category: 'dishwasher',
    },
    warranty: {
      warrantyId: 'W444555666',
      validityDate: '2026-01-15',
      isVerified: true,
    },
    description: 'Dishwasher not draining properly, water remaining after cycle completion. Customer reports standing water at bottom and foul smell. Issue started 3 days ago after power outage.',
    status: 'assigned-to-worker',
    assignedOemId: 'oem-samsung',
    assignedWorkerId: 'w1',
    createdAt: '2025-08-28T08:30:00Z',
    updatedAt: new Date().toISOString(),
    timeline: [
      {
        id: 't7',
        timestamp: '2025-08-28T08:30:00Z',
        type: 'created',
        description: 'Complaint submitted by customer',
        userId: '4',
        userRole: 'customer',
      },
      {
        id: 't8',
        timestamp: '2025-08-28T09:00:00Z',
        type: 'verified',
        description: 'Complaint verified and assigned to Samsung OEM',
        userId: 'admin-1',
        userRole: 'admin',
      },
      {
        id: 't9',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        type: 'worker-proposed',
        description: 'Worker Mike Johnson proposed for assignment by Samsung OEM - awaiting worker response',
        userId: 'oem-samsung',
        userRole: 'oem',
      },
    ],
  },
  {
    id: 'c5',
    customerId: '5',
    customer: {
      name: 'Michael Rodriguez',
      address: '567 Oak Drive, Suburban Area',
      phone: '+1-555-5678',
      email: 'michael.r@email.com',
    },
    product: {
      company: 'Samsung',
      type: 'Refrigerator RF23M8070SR',
      category: 'refrigerator',
    },
    warranty: {
      warrantyId: 'W777888999',
      validityDate: '2025-11-30',
      isVerified: true,
    },
    description: 'Refrigerator making strange clicking noises and ice maker stopped working. Temperature fluctuating between compartments. Problem persists even after reset.',
    status: 'assigned-to-worker',
    assignedOemId: 'oem-samsung',
    assignedWorkerId: 'w1',
    createdAt: '2025-08-29T14:15:00Z',
    updatedAt: new Date().toISOString(),
    timeline: [
      {
        id: 't10',
        timestamp: '2025-08-29T14:15:00Z',
        type: 'created',
        description: 'Complaint submitted by customer',
        userId: '5',
        userRole: 'customer',
      },
      {
        id: 't11',
        timestamp: '2025-08-29T14:45:00Z',
        type: 'verified',
        description: 'Complaint verified and assigned to Samsung OEM',
        userId: 'admin-1',
        userRole: 'admin',
      },
      {
        id: 't12',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        type: 'worker-proposed',
        description: 'Worker Mike Johnson proposed for assignment by Samsung OEM - urgent response needed',
        userId: 'oem-samsung',
        userRole: 'oem',
      },
    ],
  },
];

const mockWorkerAssignments: WorkerAssignment[] = [
  {
    complaintId: 'c3',
    workerId: 'w2',
    proposedAt: '2025-08-26T11:00:00Z',
    oemDecision: 'accepted',
    oemDecisionAt: '2025-08-26T11:15:00Z',
    workerDecision: 'accepted',
    workerDecisionAt: '2025-08-26T11:30:00Z',
    timerExpiresAt: '2025-08-27T11:00:00Z',
  },
  {
    complaintId: 'c4',
    workerId: 'w1',
    proposedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    oemDecision: 'accepted',
    oemDecisionAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(), // 25 minutes ago  
    timerExpiresAt: new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString(), // 5.5 hours remaining
    // No workerDecision - this is what makes it pending!
  },
  {
    complaintId: 'c5',
    workerId: 'w1',
    proposedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 minutes ago
    oemDecision: 'accepted',
    oemDecisionAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
    timerExpiresAt: new Date(Date.now() + 1.5 * 60 * 60 * 1000).toISOString(), // 1.5 hours remaining - URGENT!
    // No workerDecision - this is what makes it pending and urgent!
  },
];

export const useAppStore = create<AppState>()((set, get) => ({
  complaints: mockComplaints,
  workers: mockWorkers,
  workerAssignments: mockWorkerAssignments,
  
  addComplaint: (complaintData) => {
    const newComplaint: Complaint = {
      ...complaintData,
      id: `c${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timeline: [
        {
          id: `t${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'created',
          description: 'Complaint submitted by customer',
          userId: complaintData.customerId,
          userRole: 'customer',
        },
      ],
    };
    
    set(state => ({
      complaints: [...state.complaints, newComplaint],
    }));
  },
  
  updateComplaint: (id, updates) => {
    set(state => ({
      complaints: state.complaints.map(complaint =>
        complaint.id === id
          ? { ...complaint, ...updates, updatedAt: new Date().toISOString() }
          : complaint
      ),
    }));
  },
  
  addTimelineEvent: (complaintId, eventData) => {
    const newEvent: ComplaintTimelineEvent = {
      ...eventData,
      id: `t${Date.now()}`,
    };
    
    set(state => ({
      complaints: state.complaints.map(complaint =>
        complaint.id === complaintId
          ? {
              ...complaint,
              timeline: [...complaint.timeline, newEvent],
              updatedAt: new Date().toISOString(),
            }
          : complaint
      ),
    }));
  },
  
  assignWorkerToComplaint: (complaintId, workerId, oemId) => {
    const assignment: WorkerAssignment = {
      complaintId,
      workerId,
      proposedAt: new Date().toISOString(),
      timerExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    };
    
    set(state => ({
      workerAssignments: [...state.workerAssignments, assignment],
      complaints: state.complaints.map(complaint =>
        complaint.id === complaintId
          ? {
              ...complaint,
              status: 'searching-worker',
              assignedOemId: oemId,
              assignedWorkerId: workerId,
              updatedAt: new Date().toISOString(),
            }
          : complaint
      ),
    }));
    
    // Add timeline event
    get().addTimelineEvent(complaintId, {
      timestamp: new Date().toISOString(),
      type: 'worker-proposed',
      description: `Worker ${workerId} proposed for assignment`,
      userId: oemId,
      userRole: 'oem',
    });
  },
  
  updateWorkerAssignment: (complaintId, updates) => {
    set(state => ({
      workerAssignments: state.workerAssignments.map(assignment =>
        assignment.complaintId === complaintId
          ? { ...assignment, ...updates }
          : assignment
      ),
    }));
  },

  addWorker: (workerData) => {
    const newWorker: Worker = {
      ...workerData,
      id: `w${Date.now()}`,
    };
    
    set(state => ({
      workers: [...state.workers, newWorker],
    }));
  },

  updateWorker: (id, updates) => {
    set(state => ({
      workers: state.workers.map(worker =>
        worker.id === id
          ? { ...worker, ...updates }
          : worker
      ),
    }));
  },
}));
