'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useAppStore } from '@/lib';
import { generateHappyCode } from '@/lib/utils';
import { Navbar } from '@/components/navbar';
import { ComplaintTable } from '@/components/tables/complaint-table';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { Wrench, CheckCircle, Clock, XCircle, AlertTriangle, Key, Timer, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WorkerDashboard() {
  const { user, isAuthenticated } = useAuthStore();
  const { complaints, workerAssignments, updateWorkerAssignment, updateComplaint, addTimelineEvent } = useAppStore();
  const router = useRouter();
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [showHappyCodeModal, setShowHappyCodeModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null);
  const [enteredHappyCode, setEnteredHappyCode] = useState('');
  const [acceptedComplaints, setAcceptedComplaints] = useState<{[key: string]: {happyCode: string, userHappyCode: string}}>({});
  const [removedComplaints, setRemovedComplaints] = useState<string[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'worker') {
      router.push('/login?role=worker');
    }
  }, [isAuthenticated, user, router]);

  if (!user) return null;

  // Filter assignments and complaints for current worker
  const workerAssignments_ = workerAssignments.filter(a => a.workerId === user.id);
  const assignedComplaints = complaints.filter(c => 
    c.assignedWorkerId === user.id && 
    ['assigned-to-worker', 'accepted-by-worker', 'in-progress'].includes(c.status)
  );

  // Calculate stats
  const stats = [
    {
      title: 'Total Assignments',
      value: assignedComplaints.length,
      icon: Wrench,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    },
    {
      title: 'Pending Response',
      value: workerAssignments_.filter(a => !a.workerDecision && a.oemDecision === 'accepted').length,
      icon: AlertTriangle,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
    },
    {
      title: 'Accepted',
      value: assignedComplaints.filter(c => ['accepted-by-worker', 'in-progress'].includes(c.status)).length,
      icon: CheckCircle,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
    },
    {
      title: 'Completed',
      value: complaints.filter(c => c.assignedWorkerId === user.id && c.status === 'completed').length,
      icon: CheckCircle,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
    },
  ];

  const handleWorkerDecision = (assignmentId: string, decision: 'accepted' | 'declined') => {
    setSelectedAssignment(assignmentId);
    if (decision === 'declined') {
      setShowDecisionModal(true);
    } else {
      processWorkerDecision(assignmentId, decision, '');
    }
  };

  const processWorkerDecision = (assignmentId: string, decision: 'accepted' | 'declined', reason: string = '') => {
    const assignment = workerAssignments.find(a => a.complaintId === assignmentId);
    if (!assignment) return;

    updateWorkerAssignment(assignmentId, {
      workerDecision: decision,
      workerDecisionAt: new Date().toISOString(),
      ...(decision === 'declined' && { declineReason: reason }),
    });

    if (decision === 'accepted') {
      updateComplaint(assignmentId, {
        status: 'accepted-by-worker',
        happyCode: generateHappyCode(), // Generate happy code when accepted
      });
      addTimelineEvent(assignmentId, {
        timestamp: new Date().toISOString(),
        type: 'worker-accepted',
        description: 'Worker accepted the assignment and happy code generated',
        userId: user.id,
        userRole: 'worker',
      });
      toast.success('Assignment accepted! Happy code generated. You can now start the work.');
    } else {
      updateComplaint(assignmentId, {
        status: 'assigned-to-oem', // Send back to OEM for reassignment
      });
      addTimelineEvent(assignmentId, {
        timestamp: new Date().toISOString(),
        type: 'worker-rejected',
        description: `Worker declined assignment: ${reason}`,
        userId: user.id,
        userRole: 'worker',
      });
      toast.success('Assignment declined. Sent back for reassignment.');
    }

    setShowDecisionModal(false);
    setDeclineReason('');
    setSelectedAssignment(null);
  };

  const handleStartWork = (complaintId: string) => {
    updateComplaint(complaintId, {
      status: 'in-progress',
    });
    addTimelineEvent(complaintId, {
      timestamp: new Date().toISOString(),
      type: 'worker-accepted',
      description: 'Worker started working on the complaint',
      userId: user.id,
      userRole: 'worker',
    });
    toast.success('Work started on complaint');
  };

  const handleCompleteWork = (complaintId: string) => {
    setSelectedComplaint(complaintId);
    setShowHappyCodeModal(true);
  };

  const handleHappyCodeSubmit = () => {
    if (!selectedComplaint) return;

    const complaint = complaints.find(c => c.id === selectedComplaint);
    if (!complaint || !complaint.happyCode) return;

    if (enteredHappyCode.toUpperCase() === complaint.happyCode.toUpperCase()) {
      updateComplaint(selectedComplaint, {
        status: 'completed',
      });
      addTimelineEvent(selectedComplaint, {
        timestamp: new Date().toISOString(),
        type: 'completed',
        description: 'Work completed and verified with happy code',
        userId: user.id,
        userRole: 'worker',
      });
      toast.success('Complaint completed successfully!');
      setShowHappyCodeModal(false);
      setSelectedComplaint(null);
      setEnteredHappyCode('');
    } else {
      toast.error('Invalid happy code. Please check with customer.');
    }
  };

  // Get pending assignments that need worker response
  const pendingAssignments = workerAssignments_.filter(a => 
    a.oemDecision === 'accepted' && !a.workerDecision
  );

  // Hardcoded test complaints for demonstration (without backend)
  const hardcodedTestComplaints = [
    {
      id: 'test-c1',
      customer: {
        name: 'Sarah Mitchell',
        address: '245 Oak Street, Downtown Area',
        phone: '+1-555-7890',
        email: 'sarah.mitchell@email.com',
      },
      product: {
        company: 'Samsung',
        type: 'Washing Machine WF45T6000AW',
        category: 'washing-machine',
      },
      warranty: {
        warrantyId: 'W888999000',
        validityDate: '2025-12-15',
        isVerified: true,
      },
      description: 'Washing machine not spinning properly during wash cycle. Clothes come out still very wet and machine makes grinding noise. Issue started after recent power outage.',
      assignedBy: 'Samsung OEM',
      proposedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 minutes ago
      hoursRemaining: 5,
      isUrgent: false,
    },
    {
      id: 'test-c2',
      customer: {
        name: 'David Chen',
        address: '890 Maple Drive, Residential District',
        phone: '+1-555-2468',
        email: 'david.c@home.com',
      },
      product: {
        company: 'Samsung',
        type: 'Refrigerator RF28T5001SR',
        category: 'refrigerator',
      },
      warranty: {
        warrantyId: 'W111222333',
        validityDate: '2026-02-28',
        isVerified: true,
      },
      description: 'Refrigerator ice maker completely stopped working and freezer temperature fluctuating. Food items partially thawing. Customer needs urgent repair as they run a small catering business.',
      assignedBy: 'Samsung OEM',
      proposedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
      hoursRemaining: 1,
      isUrgent: true,
    },
  ].filter(complaint => !removedComplaints.includes(complaint.id));

  const handleAcceptAssignment = (complaintId: string) => {
    setAcceptedComplaints(prev => ({
      ...prev,
      [complaintId]: { happyCode: '', userHappyCode: '' }
    }));
    toast.success('Assignment accepted! Complete the service and ask customer for their Happy Code to finish.');
  };

  const handleCompleteAssignment = (complaintId: string) => {
    const acceptedComplaint = acceptedComplaints[complaintId];
    if (acceptedComplaint && acceptedComplaint.userHappyCode.trim()) {
      toast.success('Service completed successfully! Thank you for your work.');
      setAcceptedComplaints(prev => {
        const newState = { ...prev };
        delete newState[complaintId];
        return newState;
      });
      setRemovedComplaints(prev => [...prev, complaintId]);
    } else {
      toast.error('Please enter the Happy Code provided by the customer.');
    }
  };

  const handleDeclineAssignment = (complaintId: string) => {
    setRemovedComplaints(prev => [...prev, complaintId]);
  };

  const navLinks = [
    { href: '/worker', label: 'Dashboard' },
    { href: '/worker/assignments', label: 'My Assignments' },
    { href: '/worker/history', label: 'Work History' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <Navbar title="Service Worker" links={navLinks} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Worker Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Manage your service assignments and track completed work.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.title}</h3>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Pending Assignments */}
        {hardcodedTestComplaints.length > 0 ? (
          <Card className="mb-6 shadow-md">
            <CardHeader>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
                <AlertTriangle className="h-6 w-6 mr-3 text-orange-500" />
                New Assignment Requests
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                You have {hardcodedTestComplaints.length} new assignment{hardcodedTestComplaints.length > 1 ? 's' : ''} that require your attention.
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {hardcodedTestComplaints.map((complaint) => {
                  const isUrgent = complaint.isUrgent;

                  return (
                    <div key={complaint.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-gray-50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800 transition-colors">
                      <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {complaint.product.company} {complaint.product.type}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {complaint.customer.name} - {complaint.customer.address}
                            </p>
                          </div>
                          <div className={`flex items-center text-sm font-medium px-3 py-1 rounded-full ${
                            isUrgent ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
                          }`}>
                            <Timer className="h-4 w-4 mr-1.5" />
                            {complaint.hoursRemaining}h remaining
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <div>
                            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Customer Details</h4>
                            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                              <div className="flex items-center"><Phone className="h-4 w-4 mr-2" /> {complaint.customer.phone}</div>
                              <div className="flex items-center"><MapPin className="h-4 w-4 mr-2" /> {complaint.customer.address}</div>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Assignment Details</h4>
                            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                              <p><strong>Assigned by:</strong> {complaint.assignedBy}</p>
                              <p><strong>Proposed at:</strong> {new Date(complaint.proposedAt).toLocaleString()}</p>
                            </div>
                          </div>
                          <div className="md:col-span-2">
                            <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Issue Description</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/50 p-3 rounded-md italic">
                              &quot;{complaint.description}&quot;
                            </p>
                          </div>
                        </div>

                        {/* Happy Code Input Section (shown after acceptance) */}
                        {acceptedComplaints[complaint.id] && (
                          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 bg-green-50 dark:bg-green-900/10 -mx-6 -mb-4 px-6 pb-6 rounded-b-lg">
                            <h4 className="font-medium text-green-800 dark:text-green-200 mb-3">Complete Service</h4>
                            <div className="space-y-3">
                              <div>
                                <p className="text-sm text-green-700 dark:text-green-300 mb-2">
                                  <strong>Enter Happy Code from Customer:</strong>
                                </p>
                                <p className="text-xs text-green-600 dark:text-green-400 mb-3">
                                  After completing the service, ask the customer for their Happy Code and enter it below.
                                </p>
                                <div className="flex space-x-2">
                                  <Input
                                    value={acceptedComplaints[complaint.id].userHappyCode}
                                    onChange={(e) => setAcceptedComplaints(prev => ({
                                      ...prev,
                                      [complaint.id]: {
                                        ...prev[complaint.id],
                                        userHappyCode: e.target.value
                                      }
                                    }))}
                                    placeholder="Enter Customer's Happy Code"
                                    className="flex-1 text-center font-mono uppercase"
                                  />
                                  <Button
                                    onClick={() => handleCompleteAssignment(complaint.id)}
                                    disabled={!acceptedComplaints[complaint.id].userHappyCode.trim()}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                  >
                                    Complete Service
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Action Buttons - only show if not accepted */}
                        {!acceptedComplaints[complaint.id] && (
                          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setSelectedAssignment(complaint.id);
                                setShowDecisionModal(true);
                              }}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Decline
                            </Button>
                            <Button
                              onClick={() => handleAcceptAssignment(complaint.id)}
                              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white"
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Accept Assignment
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="mb-6">
            <CardContent className="text-center py-12">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                All Caught Up!
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                You have no pending assignment requests.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Active Assignments */}
        <div className="space-y-6">
          {assignedComplaints.length > 0 ? (
            <Card className="shadow-md">
              <CardHeader>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Active Assignments</h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your ongoing service tasks.</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {assignedComplaints.map((complaint) => (
                    <div key={complaint.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-gray-50 dark:bg-gray-800/50">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {complaint.product.company} {complaint.product.type}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {complaint.customer.name} - {complaint.customer.address}
                          </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          complaint.status === 'accepted-by-worker' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200' :
                          complaint.status === 'in-progress' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                        }`}>
                          {complaint.status === 'accepted-by-worker' ? 'Ready to Start' :
                           complaint.status === 'in-progress' ? 'In Progress' : complaint.status}
                        </div>
                      </div>

                      <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          <strong>Issue:</strong> {complaint.description}
                        </p>

                        {complaint.happyCode && (
                          <div className="bg-gray-100 dark:bg-gray-900/50 p-3 rounded-md">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Happy Code for Completion:
                            </p>
                            <div className="flex items-center justify-between">
                              <span className="text-xl font-mono font-bold text-gray-800 dark:text-gray-200 tracking-widest">
                                {complaint.happyCode}
                              </span>
                              <p className="text-xs text-gray-500">
                                Customer provides this code upon satisfaction.
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end space-x-3">
                          {complaint.status === 'accepted-by-worker' && (
                            <Button
                              onClick={() => handleStartWork(complaint.id)}
                              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white"
                            >
                              <Wrench className="h-4 w-4 mr-2" />
                              Start Work
                            </Button>
                          )}
                          {complaint.status === 'in-progress' && (
                            <Button
                              variant="success"
                              onClick={() => handleCompleteWork(complaint.id)}
                            >
                              <Key className="h-4 w-4 mr-2" />
                              Enter Happy Code
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No Active Assignments
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Accepted assignments will appear here.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Decline Assignment Modal */}
        <Modal
          isOpen={showDecisionModal}
          onClose={() => setShowDecisionModal(false)}
          title="Decline Assignment"
          footer={
            <>
              <Button variant="outline" onClick={() => setShowDecisionModal(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (selectedAssignment) {
                    // For hardcoded complaints, just show the decline flow
                    const complaint = hardcodedTestComplaints.find(c => c.id === selectedAssignment);
                    if (complaint) {
                      toast.success(`Assignment for ${complaint.customer.name} declined: "${declineReason}". Sent back for reassignment.`);
                      handleDeclineAssignment(selectedAssignment);
                    } else {
                      // For real assignments, use the original function
                      processWorkerDecision(selectedAssignment, 'declined', declineReason);
                    }
                    setShowDecisionModal(false);
                    setDeclineReason('');
                    setSelectedAssignment(null);
                  }
                }}
                disabled={!declineReason.trim()}
              >
                Decline Assignment
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-300">
              Please provide a reason for declining this assignment:
            </p>
            <Textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="e.g., Not available on requested date, Outside service area, Schedule conflict, Technical specialty mismatch, etc."
              rows={3}
            />
            <div className="text-xs text-gray-500 dark:text-gray-400">
              <strong>Common decline reasons:</strong> Schedule conflict, Outside service area, Technical expertise required, Equipment not available, Personal emergency
            </div>
          </div>
        </Modal>

        {/* Happy Code Modal */}
        <Modal
          isOpen={showHappyCodeModal}
          onClose={() => setShowHappyCodeModal(false)}
          title="Complete Work"
          footer={
            <>
              <Button variant="outline" onClick={() => setShowHappyCodeModal(false)}>
                Cancel
              </Button>
              <Button
                variant="success"
                onClick={handleHappyCodeSubmit}
                disabled={!enteredHappyCode.trim()}
              >
                Complete Work
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-300">
              Please enter the Happy Code provided by the customer to complete this work:
            </p>
            <Input
              value={enteredHappyCode}
              onChange={(e) => setEnteredHappyCode(e.target.value)}
              placeholder="Enter Happy Code"
              className="text-center text-lg font-mono uppercase"
            />
            <div className="text-sm text-gray-500 dark:text-gray-400">
              The customer should have received this code when the work was satisfactorily completed.
            </div>
          </div>
        </Modal>

        {/* Worker Guidelines */}
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Work Process Guidelines
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Accept Assignment:
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Review customer location and issue</li>
                  <li>• Confirm availability for service</li>
                  <li>• Accept if you can provide quality service</li>
                  <li>• Customer receives your contact info</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Service Process:
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Contact customer to schedule visit</li>
                  <li>• Click &quot;Start Work&quot; when beginning</li>
                  <li>• Provide professional service</li>
                  <li>• Explain solution to customer</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Complete Work:
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Ensure customer satisfaction</li>
                  <li>• Share Happy Code with customer</li>
                  <li>• Customer enters code to confirm</li>
                  <li>• Payment and feedback processed</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
