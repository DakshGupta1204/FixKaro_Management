import { Worker } from './types';

// Simulate ML model for worker routing
export function calculateWorkerRoutingScore(
  worker: Worker,
  complaintLocation: { latitude: number; longitude: number },
  productCategory: string
): number {
  let score = 0;
  
  // Distance factor (closer is better)
  const distance = calculateDistance(
    worker.location.latitude,
    worker.location.longitude,
    complaintLocation.latitude,
    complaintLocation.longitude
  );
  const distanceScore = Math.max(0, 100 - distance * 2); // Reduce score by distance
  
  // Specialty match factor
  const specialtyScore = worker.specialties.some(specialty => 
    specialty.toLowerCase().includes(productCategory.toLowerCase())
  ) ? 30 : 0;
  
  // Rating factor
  const ratingScore = worker.rating * 10;
  
  // Availability factor
  const availabilityScore = worker.availability ? 20 : 0;
  
  score = distanceScore + specialtyScore + ratingScore + availabilityScore;
  
  return Math.min(100, Math.max(0, score));
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in kilometers
  return d;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function generateHappyCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function formatTimeRemaining(expiresAt: string): string {
  const now = new Date();
  const expires = new Date(expiresAt);
  const diff = expires.getTime() - now.getTime();
  
  if (diff <= 0) {
    return 'Expired';
  }
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'pending':
      return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20';
    case 'verified':
      return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20';
    case 'assigned-to-oem':
      return 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/20';
    case 'searching-worker':
      return 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/20';
    case 'assigned-to-worker':
      return 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900/20';
    case 'accepted-by-worker':
      return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20';
    case 'in-progress':
      return 'text-cyan-600 bg-cyan-100 dark:text-cyan-400 dark:bg-cyan-900/20';
    case 'completed':
      return 'text-green-700 bg-green-200 dark:text-green-300 dark:bg-green-800/20';
    case 'rejected':
      return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
    default:
      return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800/20';
  }
}
