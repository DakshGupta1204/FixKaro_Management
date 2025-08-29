'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/stores/app-store';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

export function OEMSimulation() {
  const { complaints, updateComplaint, addTimelineEvent } = useAppStore();
  const [isSimulating, setIsSimulating] = useState(false);

  const simulateComplaintFlow = async () => {
    setIsSimulating(true);
    
    // Find a pending complaint
    const pendingComplaint = complaints.find(c => c.status === 'pending');
    
    if (!pendingComplaint) {
      toast.error('No pending complaints to simulate');
      setIsSimulating(false);
      return;
    }

    try {
      // Step 1: Admin verifies complaint
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateComplaint(pendingComplaint.id, {
        status: 'verified',
        warranty: { ...pendingComplaint.warranty, isVerified: true }
      });
      addTimelineEvent(pendingComplaint.id, {
        timestamp: new Date().toISOString(),
        type: 'verified',
        description: 'Complaint verified by admin',
        userId: 'admin-sim',
        userRole: 'admin',
      });
      toast.success('Step 1: Complaint verified');

      // Step 2: Assign to OEM
      await new Promise(resolve => setTimeout(resolve, 1500));
      updateComplaint(pendingComplaint.id, {
        status: 'assigned-to-oem',
        assignedOemId: 'oem-samsung'
      });
      addTimelineEvent(pendingComplaint.id, {
        timestamp: new Date().toISOString(),
        type: 'assigned-to-oem',
        description: 'Complaint assigned to Samsung OEM',
        userId: 'admin-sim',
        userRole: 'admin',
      });
      toast.success('Step 2: Assigned to OEM');

    } catch (error) {
      toast.error('Simulation failed');
    } finally {
      setIsSimulating(false);
    }
  };

  const generateMockComplaint = () => {
    const mockProducts = [
      { company: 'Samsung', type: 'Refrigerator RT28M3022S8', category: 'refrigerator' as const },
      { company: 'LG', type: 'Washing Machine F4V5VYP2T', category: 'washing-machine' as const },
      { company: 'Whirlpool', type: 'AC 1.5T Copper', category: 'air-conditioner' as const },
      { company: 'Samsung', type: 'Microwave MW23A3110AS', category: 'microwave' as const },
    ];

    const mockCustomers = [
      { name: 'Alice Johnson', address: '456 Oak St, Downtown', phone: '+1-555-2345', email: 'alice@email.com' },
      { name: 'Bob Smith', address: '789 Pine Ave, Suburb', phone: '+1-555-3456', email: 'bob@email.com' },
      { name: 'Carol Wilson', address: '321 Elm Dr, Uptown', phone: '+1-555-4567', email: 'carol@email.com' },
    ];

    const issues = [
      'Device not turning on, no power display',
      'Making unusual noises during operation',
      'Temperature control not working properly',
      'Water leakage from the unit',
      'Error code E02 displaying repeatedly',
    ];

    const product = mockProducts[Math.floor(Math.random() * mockProducts.length)];
    const customer = mockCustomers[Math.floor(Math.random() * mockCustomers.length)];
    const issue = issues[Math.floor(Math.random() * issues.length)];

    useAppStore.getState().addComplaint({
      customerId: `customer-${Date.now()}`,
      customer,
      product,
      warranty: {
        warrantyId: `W${Math.random().toString().slice(2, 11)}`,
        validityDate: '2025-12-31',
        isVerified: false,
      },
      description: issue,
      status: 'pending',
    });

    toast.success('New complaint generated!');
  };

  const resetSimulation = () => {
    // Reset all complaints to pending status
    complaints.forEach(complaint => {
      if (complaint.status !== 'pending') {
        updateComplaint(complaint.id, {
          status: 'pending',
          assignedOemId: undefined,
          assignedWorkerId: undefined,
          warranty: { ...complaint.warranty, isVerified: false }
        });
      }
    });
    toast.success('Simulation reset complete');
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
          <Settings className="h-5 w-5 mr-2 text-blue-500" />
          OEM Simulation Controls
        </h2>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Use these controls to simulate the complaint workflow and test OEM functionality.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={generateMockComplaint}
              variant="outline"
              className="flex items-center justify-center"
            >
              <Play className="h-4 w-4 mr-2" />
              Generate Complaint
            </Button>
            
            <Button
              onClick={simulateComplaintFlow}
              disabled={isSimulating}
              className="flex items-center justify-center"
            >
              <Play className="h-4 w-4 mr-2" />
              {isSimulating ? 'Simulating...' : 'Simulate Flow'}
            </Button>
            
            <Button
              onClick={resetSimulation}
              variant="outline"
              className="flex items-center justify-center"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset Simulation
            </Button>
          </div>

          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
            <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
              Simulation Steps:
            </h3>
            <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>1. Generate new complaints with random data</li>
              <li>2. Simulate admin verification process</li>
              <li>3. Auto-assign to appropriate OEM</li>
              <li>4. Test worker assignment workflow</li>
              <li>5. Complete end-to-end complaint resolution</li>
            </ol>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
