# CallCenter CRM Platform

A professional, feature-rich Call Center CRM website built with Next.js, React, and modern web technologies. This application provides comprehensive lead management, performance tracking, and analytics for call center operations.

## 🎯 Features

### Authentication & Authorization
- **Secure Login Page** with email and password validation
- **Role-Based Access Control** - Admin and User roles with different dashboard experiences
- **Demo Credentials** provided for testing:
  - Admin: `sarah@callcenter.com`
  - User: `john@callcenter.com`
  - Password: Any 8+ character string

### Admin Dashboard
- Overview cards showing:
  - Total Users (24)
  - Total Leads (156)
  - Converted Clients (38)
  - Total Revenue ($328K)
  - New Leads Today (8)
- Interactive charts:
  - Revenue trend line chart
  - Leads vs conversions bar chart
- Quick statistics with performance metrics

### User Dashboard
- Personal performance metrics:
  - My Leads (24)
  - My Customers (8)
  - My Revenue ($125K)
  - My Deals Closed (12)
- Personal revenue chart
- Recommended actions based on activity
- Team rank display

### Leads Management
- Complete lead list with filters
- Search functionality
- Status indicators (New, Contacted, Qualified, Proposal, Converted)
- Lead details cards with hover effects
- Agent assignment information
- Lead value tracking

### Conversations
- Call log history
- Contact and agent information
- Call duration tracking
- Conversation notes
- Inbound/Outbound call categorization
- Recording access buttons

### Revenue Analytics
- Revenue trend visualization
- Conversion rate tracking
- Top performer rankings with medals
- Time period selector (Weekly, Monthly, Yearly)
- Revenue breakdown by client type
- Performance statistics

### Pricing Page
- Three-tier pricing plans:
  - Starter ($99/month)
  - Professional ($299/month) - Most Popular
  - Enterprise ($999/month)
- Detailed feature lists
- FAQ section
- Call-to-action buttons

### User Management (Admin Only)
- Complete user directory
- Search and role filtering
- User details (email, phone, department, join date)
- User management actions (Edit, Disable)

### Profile Management
- User profile editing
- Personal information management
- Performance statistics display
- Security settings section
- Two-factor authentication options
- Session management

## 🎨 Design Features

### Modern Gradient Design
- **Primary Gradient**: Blue → Purple
- **Secondary Gradient**: Teal → Cyan
- **Accent Gradient**: Pink → Orange
- Gradient buttons, cards, and headers throughout

### Dark/Light Mode Support
- Toggle between dark and light themes
- Persistent theme selection
- Optimized color schemes for both modes
- Smooth theme transitions

### Responsive Design
- **Desktop**: Full sidebar navigation, multi-column layouts
- **Tablet**: Collapsible sidebar, adjusted grid layouts
- **Mobile**: Mobile drawer sidebar, single-column layouts, touch-friendly UI

### Interactive Components
- Hover effects on cards with shadow elevation
- Smooth transitions and animations
- Loading states with spinners
- Toast notifications via Sonner
- Tooltips on action buttons

## 🛠️ Technology Stack

- **Framework**: Next.js 16.1.6
- **Runtime**: React 19.2.4
- **Styling**: Tailwind CSS 4.2 + Custom Gradients
- **UI Components**: shadcn/ui with Radix UI
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts 2.15
- **Theme**: next-themes with localStorage persistence
- **Icons**: lucide-react
- **Type Safety**: TypeScript 5.7

## 📋 Form Validations

All forms include comprehensive validation:

### Login Form
- Email format validation (RFC 5322 compliant)
- Password minimum 8 characters

### Profile Form
- Name: 2+ characters required
- Email: Valid email format required
- Phone: Numeric validation with formatting
- Department: Optional text field

### Lead Form
- Company name: 2+ characters required
- Email: Valid email format required
- Phone: Numeric validation required
- Status: Enum selection required
- Value: Optional numeric field

## 🔐 Security Features

- Password validation (8+ characters)
- Email format validation
- Phone number validation
- Form field requirements
- Route protection with authentication checks
- Session management via localStorage
- Input sanitization

## 📊 Mock Data Included

The application comes with comprehensive mock data:
- 4 sample users (1 Admin, 3 Team Members)
- 5 sample leads with various statuses
- 3 sample customers
- 3 sample conversations with details
- 6 months of revenue/conversion data
- Admin and user statistics

## 🚀 Getting Started

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
pnpm install

# Run development server
pnpm dev

# Open browser
# Navigate to http://localhost:3000
```

### First Login

1. Go to the login page
2. Use one of the demo credentials:
   - Admin: `sarah@callcenter.com` / any password
   - User: `john@callcenter.com` / any password
3. You'll be redirected to the appropriate dashboard based on your role

### Navigation

Once logged in, use the sidebar to navigate to:
- Dashboard (Admin/User specific)
- Leads Management
- Conversations
- Pricing Plans
- Revenue Analytics
- User Management (Admin only)
- Profile Settings

## 📁 Project Structure

```
app/
├── auth/
│   ├── login/
│   │   └── page.tsx          # Login page
│   └── layout.tsx            # Auth layout
├── (app)/
│   ├── dashboard/
│   │   ├── admin/
│   │   │   └── page.tsx      # Admin dashboard
│   │   └── user/
│   │       └── page.tsx      # User dashboard
│   ├── leads/
│   │   └── page.tsx          # Leads management
│   ├── conversations/
│   │   └── page.tsx          # Conversations
│   ├── pricing/
│   │   └── page.tsx          # Pricing plans
│   ├── revenue/
│   │   └── page.tsx          # Revenue analytics
│   ├── users/
│   │   └── page.tsx          # User management
│   ├── profile/
│   │   └── page.tsx          # User profile
│   └── layout.tsx            # App layout with sidebar
├── layout.tsx                # Root layout with theme provider
├── page.tsx                  # Root page (redirect to login or dashboard)
└── globals.css               # Global styles with gradients

components/
├── sidebar.tsx               # Navigation sidebar
├── metric-card.tsx           # Reusable metric card component
├── user-avatar.tsx           # User avatar component
├── theme-toggle.tsx          # Dark/Light mode toggle
├── chart-card.tsx            # Chart wrapper component
├── tooltip-wrapper.tsx       # Tooltip utility component
├── theme-provider.tsx        # Theme provider setup
└── ui/                       # shadcn/ui components

lib/
├── types.ts                  # TypeScript interfaces
├── validators.ts             # Zod validation schemas
├── mock-data.ts              # Mock data for development
└── utils.ts                  # Utility functions
```

## 🎯 User Roles

### Admin Role
- Access to full admin dashboard
- View all users and leads
- Access user management page
- View company-wide analytics
- See all team member performance

### User Role
- Access to personal dashboard
- View assigned leads
- Track personal performance
- Access personal profile
- View pricing and general pages

## 🎨 Customization

### Updating Colors

Edit gradient colors in `app/globals.css`:

```css
:root {
  --gradient-primary: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%);
  --gradient-secondary: linear-gradient(135deg, #14B8A6 0%, #06B6D4 100%);
  --gradient-accent: linear-gradient(135deg, #EC4899 0%, #F97316 100%);
}
```

### Modifying Mock Data

Update or add data in `lib/mock-data.ts`:

```typescript
export const mockUsers: User[] = [
  // Add or modify user data here
];
```

### Changing Form Validations

Update schemas in `lib/validators.ts` using Zod:

```typescript
export const loginSchema = z.object({
  // Modify validation rules here
});
```

## 📝 License

This project is built with v0.app and uses Next.js, React, and other open-source libraries.

## 🤝 Support

For issues, questions, or feature requests, please refer to the documentation or contact support.

---

**Note**: This is a demo application with mock data. For production use, connect to a real backend API and database.
