'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/lib/stores/auth-store';
import { UserRole } from '@/lib/types';
import { USER_ROLES } from '@/lib/constants';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  companyName?: string;
  serviceArea?: string;
}

export default function RegisterPage() {
  const { register: registerUser, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<RegisterFormData>();

  const watchedRole = watch('role');
  const watchedPassword = watch('password');

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const onSubmit = async (data: RegisterFormData) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    
    try {
      const userData = {
        name: data.name,
        email: data.email,
        role: data.role,
        ...(data.role === 'oem' && { companyName: data.companyName }),
        ...(data.role === 'worker' && { serviceArea: data.serviceArea }),
      };

      const success = await registerUser({ ...userData, password: data.password });
      if (success) {
        toast.success('Account created successfully!');
        router.push('/');
      } else {
        toast.error('Email already exists');
      }
    } catch (error) {
      toast.error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar title="CRM Platform" />
      
      <main className="max-w-md mx-auto px-4 py-12">
        <Card>
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlus className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Create Account
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Join the CRM platform
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Input
                label="Full Name"
                placeholder="Enter your full name"
                {...register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters',
                  },
                })}
                error={errors.name?.message}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="Enter your email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address',
                  },
                })}
                error={errors.email?.message}
              />

              <Input
                label="Password"
                type="password"
                placeholder="Create a password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                })}
                error={errors.password?.message}
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="Confirm your password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (value) =>
                    value === watchedPassword || 'Passwords do not match',
                })}
                error={errors.confirmPassword?.message}
              />

              <Select
                label="Role"
                options={USER_ROLES}
                {...register('role', { required: 'Please select your role' })}
                error={errors.role?.message}
              />

              {/* Conditional fields based on role */}
              {watchedRole === 'oem' && (
                <Input
                  label="Company Name"
                  placeholder="Enter your company name"
                  {...register('companyName', {
                    required: 'Company name is required for OEM accounts',
                  })}
                  error={errors.companyName?.message}
                />
              )}

              {watchedRole === 'worker' && (
                <Input
                  label="Service Area"
                  placeholder="Enter your service area (e.g., North District)"
                  {...register('serviceArea', {
                    required: 'Service area is required for worker accounts',
                  })}
                  error={errors.serviceArea?.message}
                />
              )}

              <Button
                type="submit"
                className="w-full"
                isLoading={isLoading}
                disabled={isLoading}
              >
                Create Account
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="text-green-600 dark:text-green-400 hover:underline font-medium"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
