import { create } from 'zustand';
import { AuthState, User, UserRole } from '../types';

// Mock users database
const mockUsers: (User & { password: string })[] = [
  {
    id: '1',
    email: 'customer@example.com',
    password: 'password',
    name: 'John Customer',
    role: 'customer',
  },
  {
    id: '2',
    email: 'admin@example.com',
    password: 'password',
    name: 'Admin User',
    role: 'admin',
  },
  {
    id: '3',
    email: 'oem@example.com',
    password: 'password',
    name: 'OEM Manager',
    role: 'oem',
    companyName: 'Samsung Electronics',
  },
  {
    id: '4',
    email: 'worker@example.com',
    password: 'password',
    name: 'Service Worker',
    role: 'worker',
    serviceArea: 'North District',
  },
];

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  
  login: async (email: string, password: string): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const user = mockUsers.find(u => u.email === email && u.password === password);
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      set({ user: userWithoutPassword, isAuthenticated: true });
      return true;
    }
    return false;
  },
  
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  
  register: async (userData: Omit<User, 'id'> & { password: string }): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const existingUser = mockUsers.find(u => u.email === userData.email);
    if (existingUser) {
      return false;
    }
    
    // Create new user
    const newUser = {
      ...userData,
      id: (mockUsers.length + 1).toString(),
    };
    mockUsers.push(newUser);
    
    const { password: _, ...userWithoutPassword } = newUser;
    set({ user: userWithoutPassword, isAuthenticated: true });
    return true;
  },
}));
