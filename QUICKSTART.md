# 🚀 Quick Start Guide - CallCenter CRM

Get up and running in 60 seconds!

## Prerequisites
- Node.js 18+ installed
- pnpm package manager (or npm/yarn)

## Installation & Running

```bash
# 1. Install dependencies
pnpm install

# 2. Start the development server
pnpm dev

# 3. Open in browser
# Navigate to http://localhost:3000
```

## 🔐 First Login

The app will redirect you to the login page. Use these **demo credentials**:

### Admin Account
```
Email:    sarah@callcenter.com
Password: (any 8+ character password)
```

### User Account
```
Email:    john@callcenter.com
Password: (any 8+ character password)
```

## 📱 Exploring the App

### Admin View (`sarah@callcenter.com`)
1. **Dashboard** - Overview of all company metrics
   - 24 Total Users
   - 156 Total Leads
   - 38 Converted Clients
   - $328K Revenue
2. **Leads** - All company leads with filters
3. **Conversations** - All call logs
4. **Pricing** - Service packages (view only)
5. **Revenue** - Analytics and top performers
6. **Users** - Team member management
7. **Profile** - Your account settings

### User View (`john@callcenter.com`)
1. **Dashboard** - Your personal performance
   - 24 Leads
   - 8 Customers
   - $125K Revenue
   - 12 Deals Closed
2. **Leads** - Your assigned leads
3. **Conversations** - Your call logs
4. **Pricing** - View plans
5. **Revenue** - Your performance analytics
6. **Profile** - Your account settings

## 🎨 Theme Toggle

- **Dark Mode Toggle**: Click the sun/moon icon in the sidebar
- **Automatic Persistence**: Your theme choice is saved
- Works across all pages

## 🔍 Key Features to Try

### 1. Search Functionality
- **Leads Page**: Search leads by name/email
- **Conversations Page**: Search by contact name
- **Users Page**: Search by name/email

### 2. Filters
- **Leads**: Filter by status (New, Contacted, Qualified, Proposal, Converted)
- **Users**: Filter by role (Admin, Team Member)

### 3. Charts
- **Admin Dashboard**: Revenue trend and leads conversion
- **User Dashboard**: Personal revenue trend
- **Revenue Page**: Revenue and conversion trends

### 4. Interactive Cards
- **Metric Cards**: Hover for elevation effect
- **Lead/User Cards**: Click for details, hover for scale effect
- All cards are fully responsive

### 5. Forms
Try editing your profile:
1. Click **Profile** in sidebar
2. Update your name, email, phone, or department
3. Click **Save Changes**
4. You'll see a success message

## 📊 Mock Data Overview

### Users (4 total)
- Sarah Johnson (Admin)
- John Smith (User) ← Demo user
- Emily Davis (User)
- Michael Chen (User)

### Leads (5 total)
- Acme Corporation (Converted - $50K)
- Tech Startup Inc (Proposal - $35K)
- Global Services Ltd (Qualified - $25K)
- Enterprise Solutions (Contacted - $15K)
- Digital Dynamics (New)

### Customers (3 total)
- Acme Corporation ($125K total value)
- Tech Innovations ($87.5K)
- Global Services ($62K)

### Conversations (3 total)
- Robert Wilson - 7 min call (Completed)
- Lisa Anderson - 10 min call (Completed)
- David Brown - 5 min call (Completed)

## 🎯 Navigation Tips

### Sidebar
- **Desktop**: Always visible on left
- **Mobile**: Click hamburger menu (≡) to open
- **Icons**: Each icon represents a page
- **Active Page**: Highlighted with gradient background
- **Logout**: Click "Logout" button at bottom

### Mobile Navigation
1. Tap the menu button (☰) in top-left corner
2. Tap destination page
3. Menu closes automatically
4. Scroll down to see more options

## 🎨 Design Elements

### Gradients (Used throughout)
- **Blue → Purple**: Primary buttons, metric cards
- **Teal → Cyan**: Secondary elements
- **Pink → Orange**: Accent elements

### Colors
- **Light Mode**: White backgrounds, dark text
- **Dark Mode**: Dark backgrounds, light text
- **Status Colors**: 
  - Blue = New
  - Yellow = Contacted
  - Purple = Qualified
  - Orange = Proposal
  - Green = Converted

## ⚠️ Demo Limitations

- Data is mock data (not connected to backend)
- Changes don't persist on page refresh
- No real email verification
- No actual authentication (demo only)

## 📚 For Production Use

To use this as a production app:

1. **Replace Mock Data** → Connect to real database
2. **Implement Authentication** → Use Auth.js or similar
3. **Add API Routes** → Replace mock data with API calls
4. **Add Validations** → Backend validation on server
5. **Implement Database** → Use PostgreSQL, MongoDB, etc.
6. **Deploy** → Vercel, AWS, or your preferred platform

## 🆘 Troubleshooting

### App won't load
```bash
# Clear node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm dev
```

### Login not working
- Use the exact demo emails provided
- Password can be any 8+ characters
- Check browser console for errors

### Styling looks wrong
- Try clearing browser cache (Ctrl+Shift+Delete)
- Ensure you're using latest browser version
- Check if dark/light mode is set correctly

### Charts not showing
- Charts load with animation (wait 1-2 seconds)
- Ensure JavaScript is enabled
- Check browser console for errors

## 📖 More Documentation

- **README.md** - Detailed feature overview
- **IMPLEMENTATION.md** - Technical implementation details
- **lib/types.ts** - TypeScript interfaces
- **lib/validators.ts** - Form validation rules
- **lib/mock-data.ts** - Sample data structure

## 🎉 You're Ready!

Explore the app and try out all the features. Enjoy the professional Call Center CRM experience!

---

**Need Help?** Check the README.md for more detailed information about each feature.
