'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/stores/app-store';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export function TestDataGenerator() {
  const { addComplaint } = useAppStore();
  const [isGenerating, setIsGenerating] = useState(false);

  const sampleComplaints = [
    {
      customer: {
        name: 'Sarah Johnson',
        address: '456 Oak Avenue, Downtown',
        phone: '+1-555-7890',
        email: 'sarah.j@email.com',
      },
      product: {
        company: 'LG',
        type: 'Front Load Washing Machine WM3488HW',
        category: 'washing-machine' as const,
      },
      warranty: {
        warrantyId: 'W-LG-78901',
        validityDate: '2025-11-30',
        isVerified: false,
      },
      description: 'Machine stops mid-cycle and displays error code UE. Clothes come out still soaking wet.',
    },
    {
      customer: {
        name: 'Michael Chen',
        address: '789 Pine Street, Suburbs',
        phone: '+1-555-3456',
        email: 'mike.chen@email.com',
      },
      product: {
        company: 'Whirlpool',
        type: 'Side-by-Side Refrigerator WRS325SDHZ',
        category: 'refrigerator' as const,
      },
      warranty: {
        warrantyId: 'W-WP-34567',
        validityDate: '2026-02-15',
        isVerified: false,
      },
      description: 'Ice maker not working, no ice production for the past week. Water dispenser works fine.',
    },
    {
      customer: {
        name: 'Lisa Rodriguez',
        address: '234 Maple Lane, Uptown',
        phone: '+1-555-9012',
        email: 'lisa.r@email.com',
      },
      product: {
        company: 'Samsung',
        type: 'Microwave Oven MS14K6000AS',
        category: 'microwave' as const,
      },
      warranty: {
        warrantyId: 'W-SM-90123',
        validityDate: '2025-09-30',
        isVerified: false,
      },
      description: 'Microwave turns on but does not heat food. Turntable rotates normally but no heating occurs.',
    },
  ];

  const generateTestComplaint = () => {
    setIsGenerating(true);
    
    const randomComplaint = sampleComplaints[Math.floor(Math.random() * sampleComplaints.length)];
    
    addComplaint({
      customerId: `test-${Date.now()}`,
      ...randomComplaint,
      status: 'pending',
    });

    toast.success('✅ Test complaint generated! Check admin panel for verification.');
    setIsGenerating(false);
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
          🧪 Test Data Generator
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Generate sample complaints to test the workflow
        </p>
      </CardHeader>
      <CardContent>
        <Button
          onClick={generateTestComplaint}
          disabled={isGenerating}
          size="sm"
          className="bg-green-600 hover:bg-green-700"
        >
          {isGenerating ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Plus className="h-4 w-4 mr-2" />
          )}
          Generate Test Complaint
        </Button>
      </CardContent>
    </Card>
  );
}
