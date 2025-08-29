'use client';

import { Complaint } from '@/lib/types';
import { StatusBadge } from '../ui/status-badge';
import { Button } from '../ui/button';
import { Card, CardHeader, CardContent } from '../ui/card';
import { Eye, Calendar, User, Package, Shield } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '../ui/modal';

interface ComplaintTableProps {
  complaints: Complaint[];
  actions?: (complaint: Complaint) => React.ReactNode;
  title?: string;
  emptyMessage?: string;
}

export function ComplaintTable({ 
  complaints, 
  actions, 
  title = "Complaints",
  emptyMessage = "No complaints found"
}: ComplaintTableProps) {
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  if (complaints.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Package className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Complaint
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {complaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        #{complaint.id}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                        {complaint.description}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {complaint.customer.name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {complaint.customer.phone}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Package className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {complaint.product.company}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {complaint.product.type}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={complaint.status} />
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(complaint.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedComplaint(complaint)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        {actions?.(complaint)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Complaint Details Modal */}
      <Modal
        isOpen={!!selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        title="Complaint Details"
        size="lg"
      >
        {selectedComplaint && (
          <ComplaintDetails complaint={selectedComplaint} />
        )}
      </Modal>
    </>
  );
}

function ComplaintDetails({ complaint }: { complaint: Complaint }) {
  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">
            Complaint Information
          </h4>
          <div className="space-y-2 text-sm">
            <div><span className="font-medium">ID:</span> #{complaint.id}</div>
            <div><span className="font-medium">Status:</span> <StatusBadge status={complaint.status} /></div>
            <div><span className="font-medium">Created:</span> {new Date(complaint.createdAt).toLocaleString()}</div>
            <div><span className="font-medium">Updated:</span> {new Date(complaint.updatedAt).toLocaleString()}</div>
          </div>
        </div>
        
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">
            Customer Information
          </h4>
          <div className="space-y-2 text-sm">
            <div><span className="font-medium">Name:</span> {complaint.customer.name}</div>
            <div><span className="font-medium">Email:</span> {complaint.customer.email}</div>
            <div><span className="font-medium">Phone:</span> {complaint.customer.phone}</div>
            <div><span className="font-medium">Address:</span> {complaint.customer.address}</div>
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div>
        <h4 className="font-medium text-gray-900 dark:text-white mb-2">
          Product Information
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div><span className="font-medium">Company:</span> {complaint.product.company}</div>
          <div><span className="font-medium">Type:</span> {complaint.product.type}</div>
          <div><span className="font-medium">Category:</span> {complaint.product.category}</div>
        </div>
      </div>

      {/* Warranty Info */}
      <div>
        <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center">
          <Shield className="h-4 w-4 mr-1" />
          Warranty Information
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><span className="font-medium">Warranty ID:</span> {complaint.warranty.warrantyId}</div>
          <div><span className="font-medium">Valid Until:</span> {complaint.warranty.validityDate}</div>
          <div>
            <span className="font-medium">Verified:</span> {' '}
            <span className={complaint.warranty.isVerified ? 'text-green-600' : 'text-yellow-600'}>
              {complaint.warranty.isVerified ? 'Yes' : 'Pending'}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div>
        <h4 className="font-medium text-gray-900 dark:text-white mb-2">
          Issue Description
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
          {complaint.description}
        </p>
      </div>

      {/* Timeline */}
      <div>
        <h4 className="font-medium text-gray-900 dark:text-white mb-2">
          Timeline
        </h4>
        <div className="space-y-3">
          {complaint.timeline.map((event, index) => (
            <div key={event.id} className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-3 h-3 bg-green-500 rounded-full mt-1.5"></div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-gray-900 dark:text-white">
                  {event.description}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(event.timestamp).toLocaleString()} • {event.userRole}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
