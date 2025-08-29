'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore, useAppStore } from '@/lib';
import { PRODUCT_CATEGORIES, PRODUCT_COMPANIES } from '@/lib/constants';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Card, CardHeader, CardContent } from '../ui/card';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';

interface ComplaintFormData {
  productCompany: string;
  productType: string;
  productCategory: 'refrigerator' | 'washing-machine' | 'air-conditioner' | 'microwave' | 'dishwasher' | 'other';
  warrantyId: string;
  validityDate: string;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  description: string;
}

interface ComplaintFormProps {
  onSuccess?: () => void;
}

export function ComplaintForm({ onSuccess }: ComplaintFormProps) {
  const { user } = useAuthStore();
  const { addComplaint } = useAppStore();
  const [qrCodeFile, setQrCodeFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ComplaintFormData>({
    defaultValues: {
      customerName: user?.name || '',
    },
  });

  const handleQrCodeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setQrCodeFile(file);
      } else {
        toast.error('Please upload an image file');
      }
    }
  };

  const onSubmit = async (data: ComplaintFormData) => {
    if (!user) {
      toast.error('You must be logged in to submit a complaint');
      return;
    }

    setIsSubmitting(true);

    try {
      const complaintData = {
        customerId: user.id,
        customer: {
          name: data.customerName,
          address: data.customerAddress,
          phone: data.customerPhone,
          email: user.email,
        },
        product: {
          company: data.productCompany,
          type: data.productType,
          category: data.productCategory,
        },
        warranty: {
          qrCodeImage: qrCodeFile ? URL.createObjectURL(qrCodeFile) : undefined,
          warrantyId: data.warrantyId,
          validityDate: data.validityDate,
        },
        description: data.description,
        status: 'pending' as const,
      };

      addComplaint(complaintData);
      toast.success('Complaint submitted successfully!');
      reset();
      setQrCodeFile(null);
      onSuccess?.();
    } catch (error) {
      toast.error('Failed to submit complaint');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Submit New Complaint
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Please fill in all the required information about your product and issue.
        </p>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Product Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Product Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Product Company *"
                options={PRODUCT_COMPANIES.map(company => ({ value: company, label: company }))}
                {...register('productCompany', { required: 'Product company is required' })}
                error={errors.productCompany?.message}
              />
              
              <Select
                label="Product Category *"
                options={PRODUCT_CATEGORIES}
                {...register('productCategory', { required: 'Product category is required' })}
                error={errors.productCategory?.message}
              />
            </div>
            
            <Input
              label="Product Type/Model *"
              placeholder="e.g., RT28M3022S8, Front Load Washing Machine"
              {...register('productType', { required: 'Product type is required' })}
              error={errors.productType?.message}
            />
          </div>

          {/* Warranty Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Warranty Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Warranty Card ID *"
                placeholder="e.g., W123456789"
                {...register('warrantyId', { required: 'Warranty ID is required' })}
                error={errors.warrantyId?.message}
              />
              
              <Input
                label="Warranty Validity Date *"
                type="date"
                {...register('validityDate', { required: 'Validity date is required' })}
                error={errors.validityDate?.message}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                QR Code Image (Optional)
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrCodeUpload}
                  className="hidden"
                  id="qr-upload"
                />
                <label
                  htmlFor="qr-upload"
                  className="flex items-center space-x-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  <span className="text-sm">Upload QR Code</span>
                </label>
                {qrCodeFile && (
                  <span className="text-sm text-green-600 dark:text-green-400">
                    {qrCodeFile.name}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Customer Information
            </h3>
            
            <Input
              label="Full Name *"
              {...register('customerName', { required: 'Name is required' })}
              error={errors.customerName?.message}
            />
            
            <Textarea
              label="Address *"
              placeholder="Complete address with city and postal code"
              {...register('customerAddress', { required: 'Address is required' })}
              error={errors.customerAddress?.message}
            />
            
            <Input
              label="Phone Number *"
              type="tel"
              placeholder="+1-555-0123"
              {...register('customerPhone', { 
                required: 'Phone number is required',
                pattern: {
                  value: /^[\+]?[1-9][\d]{0,15}$/,
                  message: 'Please enter a valid phone number'
                }
              })}
              error={errors.customerPhone?.message}
            />
          </div>

          {/* Issue Description */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Issue Description
            </h3>
            
            <Textarea
              label="Describe the problem *"
              placeholder="Please provide a detailed description of the issue you're experiencing"
              rows={4}
              {...register('description', { 
                required: 'Description is required',
                minLength: {
                  value: 20,
                  message: 'Please provide a more detailed description (at least 20 characters)'
                }
              })}
              error={errors.description?.message}
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => reset()}
              disabled={isSubmitting}
            >
              Reset Form
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              disabled={isSubmitting}
            >
              Submit Complaint
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
