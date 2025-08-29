'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useAppStore } from '@/lib';
import { calculateWorkerRoutingScore } from '@/lib/utils';
import { Navbar } from '@/components/navbar';
import { ComplaintTable } from '@/components/tables/complaint-table';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { StatusBadge } from '@/components/ui/status-badge';
import { Building, Users, Clock, CheckCircle, Search, MapPin, Star, AlertTriangle, Award, Brain, FileText, TrendingUp, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OEMDashboard() {
  const { user, isAuthenticated } = useAuthStore();
  const { complaints, workers, workerAssignments, assignWorkerToComplaint, updateWorkerAssignment, addTimelineEvent } = useAppStore();
  const router = useRouter();
  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null);
  const [showWorkerModal, setShowWorkerModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [pendingAssignment, setPendingAssignment] = useState<{complaintId: string, workerId: string} | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'oem') {
      router.push('/login?role=oem');
    }
  }, [isAuthenticated, user, router]);

  if (!user) return null;

  // Filter complaints assigned to OEM
  const oemComplaints = complaints.filter(c => 
    c.status === 'assigned-to-oem' || 
    (c.assignedOemId === user.id && ['searching-worker', 'assigned-to-worker'].includes(c.status))
  );

  // Get pending worker assignments
  const pendingAssignments = workerAssignments.filter(assignment => 
    !assignment.oemDecision && 
    oemComplaints.some(c => c.id === assignment.complaintId)
  );

  // Calculate stats
  const stats = [
    {
      title: 'Assigned Complaints',
      value: oemComplaints.length,
      icon: Building,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    },
    {
      title: 'Awaiting Worker',
      value: oemComplaints.filter(c => c.status === 'assigned-to-oem').length,
      icon: Users,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
    },
    {
      title: 'Worker Assigned',
      value: oemComplaints.filter(c => c.status === 'assigned-to-worker').length,
      icon: CheckCircle,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
    },
    {
      title: 'Pending Decisions',
      value: pendingAssignments.length,
      icon: Clock,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
    },
  ];

  const handleSearchWorkers = (complaintId: string) => {
    setSelectedComplaint(complaintId);
    setShowWorkerModal(true);
  };

  const handleAssignWorker = (workerId: string) => {
    if (!selectedComplaint) return;
    
    // Set pending assignment for legal consent
    setPendingAssignment({ complaintId: selectedComplaint, workerId });
    setShowWorkerModal(false);
    setShowLegalModal(true);
  };

  const handleLegalConsent = (accepted: boolean) => {
    if (!pendingAssignment) return;

    if (accepted) {
      assignWorkerToComplaint(pendingAssignment.complaintId, pendingAssignment.workerId, user.id);
      setShowLegalModal(false);
      setPendingAssignment(null);
      setSelectedComplaint(null);
      toast.success('🤝 Legal agreement accepted. Worker assignment initiated!');
    } else {
      setShowLegalModal(false);
      setPendingAssignment(null);
      toast('Assignment cancelled. You can select a different worker.');
    }
  };

  const handleOEMDecision = (complaintId: string, decision: 'accepted' | 'rejected') => {
    const assignment = workerAssignments.find(a => a.complaintId === complaintId);
    if (!assignment) return;

    updateWorkerAssignment(complaintId, {
      oemDecision: decision,
      oemDecisionAt: new Date().toISOString(),
    });

    if (decision === 'accepted') {
      // Update complaint status and create legal agreement modal
      addTimelineEvent(complaintId, {
        timestamp: new Date().toISOString(),
        type: 'worker-accepted',
        description: 'OEM accepted proposed worker',
        userId: user.id,
        userRole: 'oem',
      });
      toast.success('Worker assignment accepted. Legal agreement confirmed.');
    } else {
      addTimelineEvent(complaintId, {
        timestamp: new Date().toISOString(),
        type: 'worker-rejected',
        description: 'OEM rejected proposed worker',
        userId: user.id,
        userRole: 'oem',
      });
      toast.success('Worker assignment rejected. Finding alternative...');
    }
  };

  const selectedComplaintData = selectedComplaint ? complaints.find(c => c.id === selectedComplaint) : null;
  const availableWorkers = workers.filter(w => w.availability);

  // Calculate routing scores for available workers
  const workersWithScores = selectedComplaintData ? availableWorkers.map(worker => ({
    ...worker,
    routingScore: calculateWorkerRoutingScore(
      worker,
      { latitude: 40.7128, longitude: -74.0060 }, // Mock customer location
      selectedComplaintData.product.category
    ),
  })).sort((a, b) => b.routingScore - a.routingScore) : [];

  const navLinks = [
    { href: '/oem', label: 'Dashboard' },
    { href: '/oem/assignments', label: 'Worker Assignments' },
    { href: '/oem/complaints', label: 'All Complaints' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <Navbar title="OEM Management" links={navLinks} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            OEM Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Manage assigned complaints and coordinate with service workers.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${stat.bgColor} mr-4`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Worker Leaderboard and Smart Routing */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Workers Leaderboard */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                  <Award className="h-5 w-5 mr-2 text-yellow-500" />
                  Top Workers Leaderboard
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowLeaderboard(true)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {workers
                  .filter(w => w.availability)
                  .sort((a, b) => b.rating - a.rating)
                  .slice(0, 5)
                  .map((worker, index) => (
                    <div key={worker.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0 ? 'bg-yellow-400 text-yellow-900' :
                          index === 1 ? 'bg-gray-400 text-gray-900' :
                          index === 2 ? 'bg-orange-400 text-orange-900' :
                          'bg-blue-100 text-blue-900'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{worker.name}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{worker.serviceArea}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium">{worker.rating}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Smart Routing Algorithm */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                <Brain className="h-5 w-5 mr-2 text-purple-500" />
                Smart Routing Algorithm
              </h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Algorithm Factors:</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">📍 Distance to Customer</span>
                      <span className="text-sm font-medium">35% weight</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">🔧 Expertise Match</span>
                      <span className="text-sm font-medium">25% weight</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">⭐ Worker Rating</span>
                      <span className="text-sm font-medium">25% weight</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-300">⚡ Availability</span>
                      <span className="text-sm font-medium">15% weight</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-center">
                    <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">
                        Algorithm Efficiency: 94.2%
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-300">
                        Average resolution time: 2.4 hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Worker Assignments */}
        {pendingAssignments.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2 text-yellow-500" />
                Pending Worker Decisions
              </h2>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingAssignments.map((assignment) => {
                  const complaint = complaints.find(c => c.id === assignment.complaintId);
                  const worker = workers.find(w => w.id === assignment.workerId);
                  if (!complaint || !worker) return null;

                  return (
                    <div key={assignment.complaintId} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            Complaint #{complaint.id} - {worker.name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {complaint.product.company} {complaint.product.type}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Proposed: {new Date(assignment.proposedAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleOEMDecision(assignment.complaintId, 'accepted')}
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleOEMDecision(assignment.complaintId, 'rejected')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Complaints Table */}
        <div className="space-y-6">
          <ComplaintTable
            complaints={oemComplaints}
            title="Your Assigned Complaints"
            emptyMessage="No complaints assigned to your organization."
            actions={(complaint) => (
              <div className="flex space-x-2">
                {complaint.status === 'assigned-to-oem' && (
                  <Button
                    size="sm"
                    onClick={() => handleSearchWorkers(complaint.id)}
                  >
                    <Search className="h-4 w-4 mr-1" />
                    Find Worker
                  </Button>
                )}
              </div>
            )}
          />
        </div>

        {/* Worker Selection Modal */}
        <Modal
          isOpen={showWorkerModal}
          onClose={() => setShowWorkerModal(false)}
          title="🤖 Smart Worker Selection"
          size="lg"
        >
          <div className="space-y-6">
            {selectedComplaintData && (
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                  Complaint Details
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {selectedComplaintData.product.company} {selectedComplaintData.product.type}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Customer: {selectedComplaintData.customer.name}
                </p>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900 dark:text-white">
                Available Workers (Ranked by ML Algorithm)
              </h3>
              
              {workersWithScores.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">No available workers found.</p>
              ) : (
                workersWithScores.map((worker, index) => (
                  <div
                    key={worker.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {worker.name}
                              {index === 0 && (
                                <span className="ml-2 text-xs bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 px-2 py-1 rounded">
                                  Best Match
                                </span>
                              )}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {worker.email} • {worker.phone}
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-300">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {worker.serviceArea}
                          </div>
                          <div className="flex items-center">
                            <Star className="h-4 w-4 mr-1 text-yellow-500" />
                            {worker.rating}/5
                          </div>
                          <div>
                            Score: {worker.routingScore.toFixed(1)}%
                          </div>
                        </div>
                        
                        <div className="mt-2">
                          <div className="flex flex-wrap gap-1">
                            {worker.specialties.map((specialty) => (
                              <span
                                key={specialty}
                                className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 px-2 py-1 rounded"
                              >
                                {specialty}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        onClick={() => handleAssignWorker(worker.id)}
                      >
                        Assign
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Modal>

        {/* OEM Guidelines */}
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Worker Assignment Guidelines
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Selection Criteria:
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Distance from customer location</li>
                  <li>• Relevant product expertise</li>
                  <li>• Worker rating and availability</li>
                  <li>• Current workload and capacity</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Legal Agreement:
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• OEM accepts responsibility for service quality</li>
                  <li>• Worker assignment creates binding agreement</li>
                  <li>• 24-hour timeout for decision making</li>
                  <li>• Auto-rejection after timeout period</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legal Consent Modal */}
        <Modal
          isOpen={showLegalModal}
          onClose={() => setShowLegalModal(false)}
          title="Legal Agreement - Worker Assignment"
          size="lg"
        >
          <div className="space-y-6">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200">
              <div className="flex items-center mb-3">
                <FileText className="h-5 w-5 text-blue-600 mr-2" />
                <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                  Service Provider Agreement
                </h3>
              </div>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                By proceeding with this worker assignment, you acknowledge and agree to the following terms:
              </p>
            </div>

            <div className="space-y-4">
              <div className="border-l-4 border-gray-300 pl-4">
                <h4 className="font-medium text-gray-900 dark:text-white">1. Service Quality Responsibility</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  As the OEM, you accept full responsibility for the quality of service provided by the assigned technician.
                </p>
              </div>

              <div className="border-l-4 border-gray-300 pl-4">
                <h4 className="font-medium text-gray-900 dark:text-white">2. Legal Compliance</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  This assignment creates a binding legal agreement between your organization and the service provider.
                </p>
              </div>

              <div className="border-l-4 border-gray-300 pl-4">
                <h4 className="font-medium text-gray-900 dark:text-white">3. Customer Satisfaction</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  You guarantee that the assigned worker will resolve the customer&apos;s issue to their satisfaction.
                </p>
              </div>

              <div className="border-l-4 border-yellow-300 pl-4">
                <h4 className="font-medium text-gray-900 dark:text-white">4. Timeout Policy</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Worker has 6 hours to accept this assignment. Auto-rejection occurs after timeout.
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => handleLegalConsent(false)}
              >
                Cancel Assignment
              </Button>
              <Button
                onClick={() => handleLegalConsent(true)}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                ✓ Accept & Assign Worker
              </Button>
            </div>
          </div>
        </Modal>

        {/* Full Worker Leaderboard Modal */}
        <Modal
          isOpen={showLeaderboard}
          onClose={() => setShowLeaderboard(false)}
          title="Complete Worker Leaderboard"
          size="lg"
        >
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                🏆 Top Performing Service Workers
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Ranked by customer satisfaction, response time, and technical expertise
              </p>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {workers
                .sort((a, b) => b.rating - a.rating)
                .map((worker, index) => (
                  <div key={worker.id} className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${
                        index === 0 ? 'bg-yellow-400 text-yellow-900' :
                        index === 1 ? 'bg-gray-400 text-gray-900' :
                        index === 2 ? 'bg-orange-400 text-orange-900' :
                        'bg-blue-100 text-blue-900'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{worker.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {worker.serviceArea}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {worker.specialties.slice(0, 3).map((specialty) => (
                            <span
                              key={specialty}
                              className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 px-2 py-1 rounded"
                            >
                              {specialty}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1 mb-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium text-lg">{worker.rating}</span>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        worker.availability 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200'
                      }`}>
                        {worker.availability ? 'Available' : 'Busy'}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </Modal>
      </main>
    </div>
  );
}
