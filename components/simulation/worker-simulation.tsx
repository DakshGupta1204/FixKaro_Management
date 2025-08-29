'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/stores/app-store';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Play, UserPlus, MapPin, Star, Wrench } from 'lucide-react';
import { Worker } from '@/lib/types';
import toast from 'react-hot-toast';

export function WorkerSimulation() {
  const { workers, complaints, workerAssignments, assignWorkerToComplaint, addWorker } = useAppStore();
  const [showAddWorker, setShowAddWorker] = useState(false);
  const [newWorker, setNewWorker] = useState({
    name: '',
    email: '',
    phone: '',
    serviceArea: '',
    specialties: '',
  });

  const simulateWorkerResponse = async () => {
    // Find pending assignments
    const pendingAssignments = workerAssignments.filter(a => 
      a.oemDecision === 'accepted' && !a.workerDecision
    );

    if (pendingAssignments.length === 0) {
      toast.error('No pending worker assignments to simulate');
      return;
    }

    const assignment = pendingAssignments[0];
    const decision = Math.random() > 0.3 ? 'accepted' : 'declined'; // 70% acceptance rate

    useAppStore.getState().updateWorkerAssignment(assignment.complaintId, {
      workerDecision: decision,
      workerDecisionAt: new Date().toISOString(),
      ...(decision === 'declined' && { 
        declineReason: 'Schedule conflict - unavailable on requested date' 
      }),
    });

    if (decision === 'accepted') {
      useAppStore.getState().updateComplaint(assignment.complaintId, {
        status: 'accepted-by-worker',
        happyCode: `HC${Math.random().toString().slice(2, 8).toUpperCase()}`,
      });
      useAppStore.getState().addTimelineEvent(assignment.complaintId, {
        timestamp: new Date().toISOString(),
        type: 'worker-accepted',
        description: 'Worker accepted the assignment',
        userId: assignment.workerId,
        userRole: 'worker',
      });
      toast.success('Worker accepted assignment - Happy code generated!');
    } else {
      useAppStore.getState().updateComplaint(assignment.complaintId, {
        status: 'assigned-to-oem',
      });
      useAppStore.getState().addTimelineEvent(assignment.complaintId, {
        timestamp: new Date().toISOString(),
        type: 'worker-rejected',
        description: 'Worker declined assignment: Schedule conflict',
        userId: assignment.workerId,
        userRole: 'worker',
      });
      toast.success('Worker declined - Sent back for reassignment');
    }
  };

  const simulateWorkProgress = async () => {
    // Find complaints in accepted state
    const acceptedComplaints = complaints.filter(c => 
      c.status === 'accepted-by-worker' || c.status === 'in-progress'
    );

    if (acceptedComplaints.length === 0) {
      toast.error('No accepted complaints to simulate work progress');
      return;
    }

    const complaint = acceptedComplaints[0];

    if (complaint.status === 'accepted-by-worker') {
      // Start work
      useAppStore.getState().updateComplaint(complaint.id, {
        status: 'in-progress',
      });
      useAppStore.getState().addTimelineEvent(complaint.id, {
        timestamp: new Date().toISOString(),
        type: 'worker-accepted',
        description: 'Worker started working on the complaint',
        userId: complaint.assignedWorkerId || 'worker-sim',
        userRole: 'worker',
      });
      toast.success('Work started on complaint');
    } else {
      // Complete work
      useAppStore.getState().updateComplaint(complaint.id, {
        status: 'completed',
      });
      useAppStore.getState().addTimelineEvent(complaint.id, {
        timestamp: new Date().toISOString(),
        type: 'completed',
        description: 'Work completed successfully with customer verification',
        userId: complaint.assignedWorkerId || 'worker-sim',
        userRole: 'worker',
      });
      toast.success('Complaint completed successfully!');
    }
  };

  const addMockWorker = () => {
    if (!newWorker.name || !newWorker.email || !newWorker.serviceArea) {
      toast.error('Please fill in required fields');
      return;
    }

    const mockWorker: Omit<Worker, 'id'> = {
      name: newWorker.name,
      email: newWorker.email,
      phone: newWorker.phone || '+1-555-0000',
      serviceArea: newWorker.serviceArea,
      specialties: newWorker.specialties.split(',').map(s => s.trim()).filter(s => s),
      rating: 4.0 + Math.random() * 1.0, // Random rating between 4.0 and 5.0
      availability: true,
      location: {
        latitude: 40.7128 + (Math.random() - 0.5) * 0.1,
        longitude: -74.0060 + (Math.random() - 0.5) * 0.1,
        address: `${Math.floor(Math.random() * 999) + 1} Service St, ${newWorker.serviceArea}`,
      },
    };

    addWorker(mockWorker);

    setNewWorker({ name: '', email: '', phone: '', serviceArea: '', specialties: '' });
    setShowAddWorker(false);
    toast.success('New worker added successfully!');
  };

  const autoAssignWorker = () => {
    // Find complaints assigned to OEM
    const oemComplaints = complaints.filter(c => c.status === 'assigned-to-oem');
    
    if (oemComplaints.length === 0) {
      toast.error('No complaints assigned to OEM for worker assignment');
      return;
    }

    const complaint = oemComplaints[0];
    const availableWorkers = workers.filter(w => w.availability);
    
    if (availableWorkers.length === 0) {
      toast.error('No available workers for assignment');
      return;
    }

    // Simple assignment logic - pick first available worker
    const selectedWorker = availableWorkers[0];
    
    assignWorkerToComplaint(complaint.id, selectedWorker.id, 'oem-samsung');
    toast.success(`Worker ${selectedWorker.name} proposed for assignment`);
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
          <Wrench className="h-5 w-5 mr-2 text-green-500" />
          Worker Simulation Controls
        </h2>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Simulate worker actions and test the assignment workflow.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              onClick={() => setShowAddWorker(true)}
              variant="outline"
              className="flex items-center justify-center"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              Add Worker
            </Button>
            
            <Button
              onClick={autoAssignWorker}
              variant="outline"
              className="flex items-center justify-center"
            >
              <MapPin className="h-4 w-4 mr-2" />
              Auto Assign
            </Button>
            
            <Button
              onClick={simulateWorkerResponse}
              className="flex items-center justify-center"
            >
              <Play className="h-4 w-4 mr-2" />
              Worker Response
            </Button>
            
            <Button
              onClick={simulateWorkProgress}
              variant="success"
              className="flex items-center justify-center"
            >
              <Star className="h-4 w-4 mr-2" />
              Work Progress
            </Button>
          </div>

          {/* Add Worker Form */}
          {showAddWorker && (
            <div className="mt-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-4">Add New Worker</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  placeholder="Worker Name *"
                  value={newWorker.name}
                  onChange={(e) => setNewWorker(prev => ({ ...prev, name: e.target.value }))}
                />
                <Input
                  placeholder="Email *"
                  type="email"
                  value={newWorker.email}
                  onChange={(e) => setNewWorker(prev => ({ ...prev, email: e.target.value }))}
                />
                <Input
                  placeholder="Phone"
                  value={newWorker.phone}
                  onChange={(e) => setNewWorker(prev => ({ ...prev, phone: e.target.value }))}
                />
                <Input
                  placeholder="Service Area *"
                  value={newWorker.serviceArea}
                  onChange={(e) => setNewWorker(prev => ({ ...prev, serviceArea: e.target.value }))}
                />
                <Input
                  placeholder="Specialties (comma separated)"
                  value={newWorker.specialties}
                  onChange={(e) => setNewWorker(prev => ({ ...prev, specialties: e.target.value }))}
                  className="md:col-span-2"
                />
              </div>
              <div className="flex space-x-2 mt-4">
                <Button onClick={addMockWorker}>Add Worker</Button>
                <Button variant="outline" onClick={() => setShowAddWorker(false)}>Cancel</Button>
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/10 rounded-lg">
            <h3 className="font-medium text-green-900 dark:text-green-100 mb-2">
              Worker Simulation Features:
            </h3>
            <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
              <li>• Add custom workers with specialties</li>
              <li>• Simulate automatic worker assignment</li>
              <li>• Test worker acceptance/decline responses</li>
              <li>• Simulate work progress and completion</li>
              <li>• Generate happy codes for verification</li>
            </ul>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {workers.length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Total Workers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {workers.filter(w => w.availability).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Available</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {workerAssignments.filter(a => a.oemDecision === 'accepted' && !a.workerDecision).length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {complaints.filter(c => c.status === 'in-progress').length}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">Active Jobs</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
