'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useAppStore } from '@/lib';
import type { Complaint } from '@/lib/types';
import { Navbar } from '@/components/navbar';
import { ComplaintForm } from '@/components/forms/complaint-form';
import { ComplaintTable } from '@/components/tables/complaint-table';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, BarChart3, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function CustomerDashboard() {
  const { user, isAuthenticated } = useAuthStore();
  const { complaints } = useAppStore();
  const router = useRouter();
  const [showComplaintForm, setShowComplaintForm] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'customer') {
      router.push('/login?role=customer');
    }
  }, [isAuthenticated, user, router]);

  if (!user) return null;

  // Filter complaints for current customer
  const userComplaints = complaints.filter(complaint => complaint.customerId === user.id);

  // Get status messages for real-time feedback
  const getStatusMessage = (complaint: Complaint) => {
    switch (complaint.status) {
      case 'pending':
        return {
          message: 'Verifying warranty details...',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50 border-yellow-200',
          icon: Clock
        };
      case 'verified':
        return {
          message: 'Warranty verified! Assigning to manufacturer...',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50 border-blue-200',
          icon: CheckCircle
        };
      case 'assigned-to-oem':
        return {
          message: 'Forwarded to manufacturer. Finding best technician...',
          color: 'text-purple-600',
          bgColor: 'bg-purple-50 border-purple-200',
          icon: Clock
        };
      case 'searching-worker':
        return {
          message: 'Smart routing algorithm finding optimal technician...',
          color: 'text-indigo-600',
          bgColor: 'bg-indigo-50 border-indigo-200',
          icon: Clock
        };
      case 'assigned-to-worker':
        return {
          message: 'Technician assigned! Awaiting confirmation...',
          color: 'text-orange-600',
          bgColor: 'bg-orange-50 border-orange-200',
          icon: Clock
        };
      case 'accepted-by-worker':
        return {
          message: 'Technician confirmed! You will be contacted shortly.',
          color: 'text-green-600',
          bgColor: 'bg-green-50 border-green-200',
          icon: CheckCircle
        };
      case 'in-progress':
        return {
          message: 'Service in progress. Please provide Happy Code when satisfied.',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50 border-blue-200',
          icon: Clock
        };
      case 'completed':
        return {
          message: 'Service completed successfully! Thank you for your feedback.',
          color: 'text-green-600',
          bgColor: 'bg-green-50 border-green-200',
          icon: CheckCircle
        };
      case 'rejected':
        return {
          message: 'Complaint rejected due to warranty verification failure.',
          color: 'text-red-600',
          bgColor: 'bg-red-50 border-red-200',
          icon: XCircle
        };
      default:
        return {
          message: 'Processing your request...',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50 border-gray-200',
          icon: Clock
        };
    }
  };

  // Calculate stats
  const stats = [
    {
      title: 'Total Complaints',
      value: userComplaints.length,
      icon: BarChart3,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    },
    {
      title: 'Pending Verification',
      value: userComplaints.filter(c => ['pending', 'verified'].includes(c.status)).length,
      icon: Clock,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
    },
    {
      title: 'In Progress',
      value: userComplaints.filter(c => ['assigned-to-oem', 'searching-worker', 'assigned-to-worker', 'accepted-by-worker', 'in-progress'].includes(c.status)).length,
      icon: Clock,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
    },
    {
      title: 'Resolved',
      value: userComplaints.filter(c => c.status === 'completed').length,
      icon: CheckCircle,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
    },
  ];

  const navLinks = [
    { href: '/customer', label: 'Dashboard' },
    { href: '/customer/complaints', label: 'My Complaints' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <Navbar title="Customer Portal" links={navLinks} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Manage your product complaints and track their status.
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

        {/* Action Buttons */}
        <div className="mb-8">
          <Button
            onClick={() => setShowComplaintForm(!showComplaintForm)}
            className="mb-4"
          >
            <Plus className="h-4 w-4 mr-2" />
            {showComplaintForm ? 'Hide Form' : 'Submit New Complaint'}
          </Button>
        </div>

        {/* Complaint Form */}
        {showComplaintForm && (
          <div className="mb-8">
            <ComplaintForm
              onSuccess={() => setShowComplaintForm(false)}
            />
          </div>
        )}

        {/* Recent Complaints */}
        <div className="space-y-6">
          {/* Live Status Updates */}
          {userComplaints.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Live Status Updates
                </h2>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {userComplaints.slice(0, 3).map((complaint) => {
                    const statusInfo = getStatusMessage(complaint);
                    const StatusIcon = statusInfo.icon;
                    return (
                      <div
                        key={complaint.id}
                        className={`p-4 rounded-lg border-2 ${statusInfo.bgColor} border-l-4`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <StatusIcon className={`h-5 w-5 ${statusInfo.color}`} />
                            <div>
                              <h3 className="font-medium text-gray-900">
                                {complaint.product.company} {complaint.product.type}
                              </h3>
                              <p className={`text-sm ${statusInfo.color}`}>
                                {statusInfo.message}
                              </p>
                              {complaint.status === 'accepted-by-worker' && complaint.assignedWorkerId && (
                                <div className="mt-2 p-2 bg-white rounded border">
                                  <p className="text-sm font-medium text-gray-900">Technician Details:</p>
                                  <p className="text-sm text-gray-600">
                                    Name: John Smith • Phone: +1-555-0199
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    ETA: 2-4 hours • Rating: ⭐ 4.8/5
                                  </p>
                                </div>
                              )}
                              {complaint.happyCode && complaint.status === 'in-progress' && (
                                <div className="mt-2 p-2 bg-green-100 rounded border border-green-300">
                                  <p className="text-sm font-medium text-green-900">
                                    Happy Code: <span className="font-mono text-lg">{complaint.happyCode}</span>
                                  </p>
                                  <p className="text-xs text-green-700">
                                    Share this code with the technician when service is completed satisfactorily
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">
                              {new Date(complaint.updatedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <ComplaintTable
            complaints={userComplaints.slice(0, 10)} // Show last 10 complaints
            title="Your Recent Complaints"
            emptyMessage="You haven't submitted any complaints yet. Click 'Submit New Complaint' to get started."
          />
        </div>

        {/* Quick Help */}
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              How It Works
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Plus className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  1. Submit Complaint
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Fill out the complaint form with product and warranty details
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  2. Verification
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Admin verifies your warranty and forwards to manufacturer
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  3. Service Assignment
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  A qualified service worker is assigned and will contact you
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
