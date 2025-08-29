# CRM Management Platform

A comprehensive Customer Relationship Management platform for handling product complaints, warranty verification, and service worker assignments across multiple stakeholders.

## Features

### 🎯 Multi-Role Architecture
- **Customer Portal**: Submit and track complaints
- **Admin Dashboard**: Verify warranties and manage routing
- **OEM Management**: Handle complaints and assign workers
- **Service Worker Interface**: Accept assignments and complete work

### 🔧 Core Functionality
- **Warranty Verification**: QR code scanning and admin validation
- **Smart Worker Routing**: ML-powered assignment based on location, expertise, and availability
- **Happy Code System**: Secure work completion verification
- **Real-time Status Tracking**: Complete timeline for all stakeholders
- **Dark/Light Mode**: Theme toggle across entire application

### 🚀 Tech Stack
- **Framework**: Next.js 15 with App Router
- **Styling**: TailwindCSS v4
- **Language**: TypeScript
- **State Management**: Zustand
- **Forms**: React Hook Form
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd management_software

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Demo Accounts

Use these credentials to test different roles:

### Customer
- **Email**: customer@example.com
- **Password**: password

### Admin
- **Email**: admin@example.com  
- **Password**: password

### OEM
- **Email**: oem@example.com
- **Password**: password

### Service Worker
- **Email**: worker@example.com
- **Password**: password

## Workflow Overview

### 1. Customer Journey
1. Customer logs in and submits complaint form
2. Provides product details, warranty information, and QR code
3. Tracks complaint status through dashboard
4. Receives Happy Code when work is completed
5. Confirms completion to close complaint

### 2. Admin Process
1. Reviews pending complaints
2. Verifies warranty details and QR codes
3. Approves or rejects warranty claims
4. Forwards verified complaints to appropriate OEM
5. Manages worker routing optimization

### 3. OEM Workflow
1. Receives verified complaints from admin
2. Searches and selects appropriate service workers
3. Reviews ML-suggested worker assignments
4. Accepts/rejects proposed workers with 24-hour timer
5. Manages legal agreements for service assignments

### 4. Worker Operations
1. Receives assignment notifications
2. Accepts or declines with reason
3. Contacts customer and schedules service
4. Updates status when work begins
5. Provides Happy Code to customer upon completion
6. Enters customer's Happy Code to finalize work

## Key Components

### State Management
- `useAuthStore`: User authentication and session management
- `useAppStore`: Complaint, worker, and assignment data
- `useThemeStore`: Dark/light mode preferences

### Core Components
- `ComplaintForm`: Customer complaint submission
- `ComplaintTable`: Tabular view with actions for each role
- `Navbar`: Navigation with theme toggle and user info
- `Modal`: Reusable modal for forms and confirmations

### Smart Features
- **ML Worker Routing**: Calculates optimal worker assignment based on:
  - Distance from customer location
  - Worker specialization match
  - Rating and availability
  - Current workload
- **Happy Code System**: Generates unique codes for secure work verification
- **Automatic Timeouts**: 24-hour decision windows with auto-rejection
- **Real-time Updates**: Instant status changes across all dashboards

## Project Structure

```
app/
├── customer/           # Customer dashboard
├── admin/             # Admin verification interface  
├── oem/               # OEM management portal
├── worker/            # Service worker interface
├── login/             # Authentication pages
├── register/          # User registration
└── globals.css        # Global styles

components/
├── forms/             # Form components
├── tables/            # Data table components  
├── ui/                # Reusable UI components
├── navbar.tsx         # Navigation component
└── theme-provider.tsx # Theme management

lib/
├── stores/            # Zustand state stores
├── types.ts           # TypeScript definitions
├── utils.ts           # Utility functions
└── constants.ts       # Application constants
```

## API Integration

The current implementation uses mock data for demonstration. To integrate with a real backend:

1. Replace mock data in `lib/stores/` with API calls
2. Update authentication to use real authentication service
3. Implement real-time notifications (WebSocket/Server-Sent Events)
4. Add proper error handling and validation
5. Implement file upload for QR codes

## Development

### Available Scripts

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

### Customization

#### Theme Colors
The application uses a black, white, and green color scheme. To modify:
- Update Tailwind color classes in components
- Modify CSS variables in `globals.css`
- Adjust theme toggle logic in `theme-store.ts`

#### Adding New Roles
To add new user roles:
1. Update `UserRole` type in `types.ts`
2. Add role to `USER_ROLES` in `constants.ts`
3. Create new dashboard in `app/[role]/`
4. Update authentication routing logic

## Production Deployment

### Environment Variables
Create `.env.local` for environment-specific configuration:

```env
NEXT_PUBLIC_API_URL=your-api-url
NEXT_PUBLIC_APP_NAME=CRM Platform
```

### Deployment Platforms
- **Vercel**: Automatic deployment with GitHub integration
- **Netlify**: JAMstack hosting with form handling
- **AWS Amplify**: Full-stack deployment with backend integration

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check existing documentation
- Review demo workflows with test accounts
