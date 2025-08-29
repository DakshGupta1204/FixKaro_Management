'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Users, Shield, Settings, Wrench } from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect to appropriate dashboard based on role
      switch (user.role) {
        case 'customer':
          router.push('/customer');
          break;
        case 'admin':
          router.push('/admin');
          break;
        case 'oem':
          router.push('/oem');
          break;
        case 'worker':
          router.push('/worker');
          break;
        default:
          break;
      }
    }
  }, [isAuthenticated, user, router]);

  const roleCards = [
    {
      title: 'Customer Portal',
      description: 'Submit and track your product complaints and warranty claims',
      icon: Users,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      href: '/login?role=customer',
    },
    {
      title: 'Admin Dashboard',
      description: 'Verify warranties and manage complaint routing',
      icon: Shield,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      href: '/login?role=admin',
    },
    {
      title: 'OEM Management',
      description: 'Handle assigned complaints and manage service workers',
      icon: Settings,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20',
      href: '/login?role=oem',
    },
    {
      title: 'Service Worker',
      description: 'Accept service assignments and complete repairs',
      icon: Wrench,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
      href: '/login?role=worker',
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <Navbar title="CRM Platform" />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Customer Relationship Management Platform
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            A comprehensive platform for managing customer complaints, warranty verification, 
            and service worker assignments across multiple stakeholders.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {roleCards.map((role, index) => {
            const Icon = role.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 ${role.bgColor} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <Icon className={`h-8 w-8 ${role.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {role.title}
                  </h3>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {role.description}
                  </p>
                  <Button 
                    onClick={() => router.push(role.href)}
                    className="w-full"
                  >
                    Access Portal
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features Section */}
        <div className="bg-white dark:bg-gray-950 rounded-lg p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
            Platform Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Warranty Verification
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Automated warranty validation with QR code scanning and admin verification
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Settings className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Smart Routing
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                AI-powered worker assignment based on location, expertise, and availability
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Multi-Role Access
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Dedicated dashboards for customers, admins, OEMs, and service workers
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            Choose your role to access the appropriate dashboard and features.
          </p>
          <div className="space-x-4">
            <Button onClick={() => router.push('/register')}>
              Create Account
            </Button>
            <Button variant="outline" onClick={() => router.push('/login')}>
              Sign In
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
