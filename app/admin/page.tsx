'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useAppStore } from '@/lib';
import type { Complaint } from '@/lib/types';
import { Navbar } from '@/components/navbar';
import { ComplaintTable } from '@/components/tables/complaint-table';
import { TestDataGenerator } from '@/components/test-data-generator';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { Shield, CheckCircle, Clock, AlertTriangle, Users, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuthStore();
  const { complaints, updateComplaint, addTimelineEvent } = useAppStore();
  const router = useRouter();
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showComplaintDetails, setShowComplaintDetails] = useState(false);
  const [selectedComplaintData, setSelectedComplaintData] = useState<Complaint | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.push('/login?role=admin');
    }
  }, [isAuthenticated, user, router]);

  if (!user) return null;

  // Filter complaints that need admin action
  const pendingComplaints = complaints.filter(c => c.status === 'pending');
  const verifiedComplaints = complaints.filter(c => c.status === 'verified');

  // Calculate stats
  const stats = [
    {
      title: 'Total Complaints',
      value: complaints.length,
      icon: Users,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    },
    {
      title: 'Pending Verification',
      value: pendingComplaints.length,
      icon: AlertTriangle,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
    },
    {
      title: 'Verified',
      value: verifiedComplaints.length,
      icon: CheckCircle,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
    },
    {
      title: 'In Progress',
      value: complaints.filter(c => ['assigned-to-oem', 'searching-worker', 'assigned-to-worker', 'accepted-by-worker', 'in-progress'].includes(c.status)).length,
      icon: Clock,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
    },
  ];

  const handleVerifyWarranty = (complaintId: string, isValid: boolean, rejectionReason?: string) => {
    const complaint = complaints.find(c => c.id === complaintId);
    if (!complaint) return;

    if (isValid) {
      updateComplaint(complaintId, {
        status: 'verified',
        warranty: {
          ...complaint.warranty,
          isVerified: true,
        },
      });
      addTimelineEvent(complaintId, {
        timestamp: new Date().toISOString(),
        type: 'verified',
        description: 'Warranty verified successfully by admin',
        userId: user.id,
        userRole: 'admin',
      });
      toast.success('✅ Warranty verified! Ready for OEM assignment.');
    } else {
      updateComplaint(complaintId, {
        status: 'rejected',
        rejectionReason: rejectionReason || 'Warranty verification failed',
      });
      addTimelineEvent(complaintId, {
        timestamp: new Date().toISOString(),
        type: 'rejected',
        description: `Complaint rejected: ${rejectionReason || 'Invalid warranty details'}`,
        userId: user.id,
        userRole: 'admin',
      });
      toast.success('❌ Complaint rejected. Customer has been notified.');
    }
  };

  const handleRejectComplaint = (complaintId: string) => {
    setSelectedComplaint(complaintId);
    setShowRejectionModal(true);
  };

  const processRejection = () => {
    if (selectedComplaint && rejectionReason.trim()) {
      handleVerifyWarranty(selectedComplaint, false, rejectionReason);
      setShowRejectionModal(false);
      setSelectedComplaint(null);
      setRejectionReason('');
    }
  };

  const handleViewComplaint = (complaint: Complaint) => {
    setSelectedComplaintData(complaint);
    setShowComplaintDetails(true);
  };

  const handleForwardToOEM = (complaintId: string) => {
    const complaint = complaints.find(c => c.id === complaintId);
    if (!complaint) return;

    const oemId = `oem-${complaint.product.company.toLowerCase()}`;
    
    updateComplaint(complaintId, {
      status: 'assigned-to-oem',
      assignedOemId: oemId,
    });
    addTimelineEvent(complaintId, {
      timestamp: new Date().toISOString(),
      type: 'assigned-to-oem',
      description: `Complaint forwarded to ${complaint.product.company} OEM for technician assignment`,
      userId: user.id,
      userRole: 'admin',
    });
    toast.success(`🏢 Forwarded to ${complaint.product.company} OEM. Smart routing will begin shortly.`);
  };

  const navLinks = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/verification', label: 'Warranty Verification' },
    { href: '/admin/routing', label: 'Worker Routing' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <Navbar title="Admin Dashboard" links={navLinks} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Verify warranties and manage complaint routing.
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

        {/* Test Data Generator */}
        <TestDataGenerator />

        {/* Pending Verification */}
        <div className="space-y-6">
          <ComplaintTable
            complaints={pendingComplaints}
            title="Complaints Awaiting Verification"
            emptyMessage="No complaints awaiting verification."
            actions={(complaint) => (
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleViewComplaint(complaint)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  Review
                </Button>
                <Button
                  size="sm"
                  variant="success"
                  onClick={() => handleVerifyWarranty(complaint.id, true)}
                >
                  <Shield className="h-4 w-4 mr-1" />
                  Verify
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleRejectComplaint(complaint.id)}
                >
                  <X className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </div>
            )}
          />

          {/* Verified Complaints */}
          <ComplaintTable
            complaints={verifiedComplaints}
            title="Verified Complaints - Ready for OEM"
            emptyMessage="No verified complaints ready for forwarding."
            actions={(complaint) => (
              <Button
                size="sm"
                onClick={() => handleForwardToOEM(complaint.id)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                ▶️ Forward to {complaint.product.company}
              </Button>
            )}
          />
        </div>

        {/* Complaint Details Modal */}
        <Modal
          isOpen={showComplaintDetails}
          onClose={() => setShowComplaintDetails(false)}
          title="Complaint Details - Warranty Verification"
          size="lg"
        >
          {selectedComplaintData && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Customer Information</h3>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p><strong>Name:</strong> {selectedComplaintData.customer.name}</p>
                      <p><strong>Phone:</strong> {selectedComplaintData.customer.phone}</p>
                      <p><strong>Email:</strong> {selectedComplaintData.customer.email}</p>
                      <p><strong>Address:</strong> {selectedComplaintData.customer.address}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Product Information</h3>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p><strong>Company:</strong> {selectedComplaintData.product.company}</p>
                      <p><strong>Type:</strong> {selectedComplaintData.product.type}</p>
                      <p><strong>Category:</strong> {selectedComplaintData.product.category}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Warranty Details</h3>
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded border border-yellow-200">
                      <p><strong>Warranty ID:</strong> {selectedComplaintData.warranty.warrantyId}</p>
                      <p><strong>Valid Until:</strong> {selectedComplaintData.warranty.validityDate}</p>
                      <p><strong>Status:</strong> 
                        <span className={`ml-1 px-2 py-1 rounded text-xs ${
                          new Date(selectedComplaintData.warranty.validityDate) > new Date() 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {new Date(selectedComplaintData.warranty.validityDate) > new Date() ? 'Valid' : 'Expired'}
                        </span>
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Issue Description</h3>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p>{selectedComplaintData.description}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-4 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setShowComplaintDetails(false)}
                >
                  Close
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setShowComplaintDetails(false);
                    handleRejectComplaint(selectedComplaintData.id);
                  }}
                >
                  Reject
                </Button>
                <Button
                  variant="success"
                  onClick={() => {
                    setShowComplaintDetails(false);
                    handleVerifyWarranty(selectedComplaintData.id, true);
                  }}
                >
                  Verify & Approve
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Rejection Modal */}
        <Modal
          isOpen={showRejectionModal}
          onClose={() => setShowRejectionModal(false)}
          title="Reject Complaint"
          footer={
            <>
              <Button variant="outline" onClick={() => setShowRejectionModal(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={processRejection}
                disabled={!rejectionReason.trim()}
              >
                Reject Complaint
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-300">
              Please provide a clear reason for rejecting this complaint. This will be communicated to the customer.
            </p>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., Warranty expired, Invalid warranty ID, Product not covered under warranty, etc."
              rows={4}
            />
          </div>
        </Modal>

        {/* Admin Guidelines */}
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Verification Guidelines
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Verify Warranty:
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Check warranty ID format and validity</li>
                  <li>• Verify expiration date is still valid</li>
                  <li>• Cross-reference with manufacturer database</li>
                  <li>• Validate QR code if provided</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Forward to OEM:
                </h3>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• Only forward verified complaints</li>
                  <li>• Ensure all customer details are complete</li>
                  <li>• Match with appropriate OEM based on product brand</li>
                  <li>• Add verification notes if necessary</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
