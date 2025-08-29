export type UserRole = 'customer' | 'admin' | 'oem' | 'worker';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyName?: string; // For OEM
  serviceArea?: string; // For Worker
}

export interface Complaint {
  id: string;
  customerId: string;
  customer: {
    name: string;
    address: string;
    phone: string;
    email: string;
  };
  product: {
    company: string;
    type: string;
    category: 'refrigerator' | 'washing-machine' | 'air-conditioner' | 'microwave' | 'dishwasher' | 'other';
  };
  warranty: {
    qrCodeImage?: string;
    warrantyId: string;
    validityDate: string;
    isVerified?: boolean;
  };
  description: string;
  status: 'pending' | 'verified' | 'assigned-to-oem' | 'searching-worker' | 'assigned-to-worker' | 'accepted-by-worker' | 'in-progress' | 'completed' | 'rejected';
  assignedOemId?: string;
  assignedWorkerId?: string;
  happyCode?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  timeline: ComplaintTimelineEvent[];
}

export interface ComplaintTimelineEvent {
  id: string;
  timestamp: string;
  type: 'created' | 'verified' | 'rejected' | 'assigned-to-oem' | 'searching-worker' | 'worker-proposed' | 'worker-accepted' | 'worker-rejected' | 'completed' | 'auto-rejected';
  description: string;
  userId: string;
  userRole: UserRole;
}

export interface Worker {
  id: string;
  name: string;
  email: string;
  phone: string;
  serviceArea: string;
  specialties: string[];
  rating: number;
  availability: boolean;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  routingScore?: number; // Calculated by ML model
}

export interface WorkerAssignment {
  complaintId: string;
  workerId: string;
  proposedAt: string;
  oemDecision?: 'accepted' | 'rejected' | 'timeout';
  oemDecisionAt?: string;
  workerDecision?: 'accepted' | 'declined';
  workerDecisionAt?: string;
  declineReason?: string;
  timerExpiresAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<boolean>;
}

export interface AppState {
  complaints: Complaint[];
  workers: Worker[];
  workerAssignments: WorkerAssignment[];
  addComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'timeline'>) => void;
  updateComplaint: (id: string, updates: Partial<Complaint>) => void;
  addTimelineEvent: (complaintId: string, event: Omit<ComplaintTimelineEvent, 'id'>) => void;
  assignWorkerToComplaint: (complaintId: string, workerId: string, oemId: string) => void;
  updateWorkerAssignment: (complaintId: string, updates: Partial<WorkerAssignment>) => void;
  addWorker: (worker: Omit<Worker, 'id'>) => void;
  updateWorker: (id: string, updates: Partial<Worker>) => void;
}

export interface ThemeState {
  isDarkMode: boolean;
  toggleTheme: () => void;
}
