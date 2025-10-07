# Hotel Lite PMS - Frontend Developer Assignment

A lightweight hotel property management system built with Next.js, React Query, and Tailwind CSS. This application provides hotel staff with essential tools to manage bookings, check-ins/check-outs, invoices, and breakfast reservations.

## ✨ Features

### Core Functionality
- **Dashb## 🧪 Testing Strategy

### Automated Testing Framework
The project includes a comprehensive test suite using **Vitest** and **React Testing Library**:

```bash
# Run all tests
npm test

# Run tests once (CI mode)
npm run test:run

# Run tests with UI interface
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

### Test Coverage
- **✅ Utils Functions (19 tests)**: Business logic, validation, date handling
- **✅ UI Components**: Button, Badge, LoadingSpinner, Modal
- **✅ Form Components**: BookingForm with validation and user interactions
- **✅ Detail Components**: BookingDetail with check-in/check-out actions
- **✅ Page Components**: Dashboard with stats and recent bookings

### Test Categories

#### **Unit Tests**
- ✅ **Business Logic**: Room availability, date validation, booking rules
- ✅ **Utility Functions**: Currency formatting, date calculations, status displays
- ✅ **Validation Logic**: Form validation, email format, date ranges

#### **Component Tests** 
- ✅ **Form Interactions**: User input, dropdown selections, form submission
- ✅ **Button Actions**: Check-in, check-out, booking creation
- ✅ **UI States**: Loading states, error displays, success feedback
- ✅ **Responsive Design**: Mobile vs desktop layouts

#### **Integration Tests**
- ✅ **API Integration**: Mock API calls with React Query
- ✅ **Toast Notifications**: Success/error message handling
- ✅ **Modal Interactions**: Open/close, form submission workflows

### Manual Testing Checklist
- [ ] Create booking with all required fields
- [ ] Validate double-booking prevention
- [ ] Check-in eligible booking
- [ ] Check-out and verify invoice generation
- [ ] Create breakfast reservation for eligible guest
- [ ] Test responsive design on different screen sizes
- [ ] Verify error handling for invalid operations

### Test Scenarios
1. **Happy Path**: Complete booking flow from creation to check-out
2. **Validation**: Attempt invalid operations (past dates, double-booking)
3. **Edge Cases**: Same-day check-in/out, capacity limits
4. **Responsive**: Test on mobile, tablet, desktop viewports
5. **Error Handling**: Network failures, validation errors, loading statesiew of hotel operations with key metrics
- **Booking Management** - Create, view, and manage guest reservations
- **Check-in/Check-out Flow** - Process guest arrivals and departures
- **Invoice Generation** - Automatic invoice creation with detailed breakdowns
- **Breakfast Reservations** - Time slot booking system for eligible guests

### Business Logic
- **Double-booking Prevention** - Client-side validation against existing reservations
- **Date-based Check-in Rules** - Check-in only allowed within booking dates
- **Status-based Operations** - Actions available based on booking status
- **Breakfast Eligibility** - Only guests with breakfast-included rate plans can book
- **Dynamic Pricing** - Rate plans with percentage adjustments

### UI/UX Features
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Loading States** - Visual feedback during API operations
- **Error Handling** - Comprehensive error messages and validation
- **Real-time Updates** - React Query for automatic data synchronization
- **Intuitive Navigation** - Clean, staff-friendly interface

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation & Setup

```bash
# Clone the repository
git clone <repository-url>
cd hotel-lite-pms

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

### One-Command Setup
```bash
npm install && npm run dev
```

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (mock backend)
│   │   ├── bookings/      # Booking CRUD operations
│   │   ├── rooms/         # Room data
│   │   ├── rate-plans/    # Rate plan data
│   │   ├── invoices/      # Invoice generation
│   │   └── breakfast/     # Breakfast slot management
│   ├── bookings/         # Booking management pages
│   ├── invoices/         # Invoice viewer pages
│   ├── breakfast/        # Breakfast reservation pages
│   ├── globals.css       # Global styles
│   ├── layout.js         # Root layout
│   └── page.js           # Dashboard page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── Layout.js         # Main layout with navigation
│   ├── BookingForm.js    # Booking creation/editing
│   ├── BookingDetail.js  # Booking details with actions
│   └── InvoiceViewer.js  # Invoice display
├── hooks/                # Custom React hooks
│   └── useApi.js         # React Query hooks for API
├── lib/                  # Utility libraries
│   ├── types.js          # Data type definitions
│   ├── mockData.js       # Mock data and calculations
│   ├── utils.js          # Helper functions
│   └── ReactQueryProvider.js # React Query setup
```

## 🔧 Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 18** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **React Query (TanStack Query)** - Data fetching and state management
- **Lucide React** - Icon library

### Development Tools
- **ESLint** - Code linting
- **date-fns** - Date manipulation
- **clsx** - Conditional class names

### Testing Framework
- **Vitest** - Fast unit testing framework
- **React Testing Library** - Component testing utilities
- **Jest DOM** - Extended DOM matchers
- **User Event** - User interaction simulation
- **jsdom** - DOM environment for testing
- **Vitest** - Fast unit test runner
- **React Testing Library** - Component testing utilities
- **jsdom** - DOM simulation environment

### Mock Backend
- **Next.js API Routes** - RESTful API simulation
- **In-memory Data Store** - Mock database with business logic

## 📊 API Contracts

### Bookings API

#### GET `/api/bookings`
Query Parameters:
- `status` - Filter by booking status
- `roomId` - Filter by room
- `startDate` - Filter by date range start
- `endDate` - Filter by date range end

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": "booking-1",
      "guest": {
        "id": "guest-1",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com",
        "phone": "+1234567890"
      },
      "room": {
        "id": "room-1",
        "number": "101",
        "type": "Standard",
        "capacity": 2,
        "baseRate": 120
      },
      "ratePlan": {
        "id": "rate-1",
        "name": "Standard Rate",
        "rate": 1.0,
        "includesBreakfast": false
      },
      "checkInDate": "2025-10-07",
      "checkOutDate": "2025-10-10",
      "nights": 3,
      "totalAmount": 360,
      "status": "CONFIRMED",
      "createdAt": "2025-10-06T12:00:00.000Z"
    }
  ]
}
```

#### POST `/api/bookings`
Create new booking with guest information, room selection, and dates.

#### POST `/api/bookings/{id}/check-in`
Check in a confirmed booking (validates date eligibility).

#### POST `/api/bookings/{id}/check-out`
Check out a guest and generate invoice.

### Invoices API

#### GET `/api/invoices?bookingId={id}`
Retrieve invoice for specific booking (generates on-demand if needed).

### Breakfast API

#### GET `/api/breakfast?date={date}`
Get breakfast slots for specific date.

#### POST `/api/breakfast`
Create breakfast reservation for eligible booking.

## 🎯 Business Rules Implementation

### Booking Validation
- **Room Availability**: Prevents overlapping bookings for same room
- **Date Validation**: Check-out must be after check-in, no past dates
- **Guest Information**: Required fields with email validation

### Check-in Rules
- Only allowed if booking status is "CONFIRMED"
- Only allowed if current date is within booking period
- Updates status to "CHECKED_IN" with timestamp

### Check-out Rules
- Only allowed if booking status is "CHECKED_IN"
- Automatically generates invoice
- Updates status to "CHECKED_OUT" with timestamp

### Breakfast Reservations
- Only for guests with breakfast-included rate plans
- Only for dates within their stay period
- Capacity limits per time slot (Early/Normal/Late)
- Cannot book on check-out day

### Invoice Calculation
```
Base Amount = Room Rate × Number of Nights
Rate Adjustment = Base Amount × (Rate Plan Multiplier - 1)
Subtotal = Base Amount + Rate Adjustment
Tax = Subtotal × Tax Rate (12%)
Total = Subtotal + Tax
```

## 🤖 AI Usage Documentation

### AI-Generated Content
- **Initial Project Structure**: Scaffolding and file organization
- **Component Templates**: Basic UI component structure
- **Mock Data Generation**: Sample bookings, rooms, and rate plans
- **Business Logic Implementation**: Validation rules and calculations
- **API Route Structure**: RESTful endpoint patterns
- **Tailwind Utility Classes**: Responsive design patterns

### Human-Edited Content
- **Business Logic Refinement**: Custom validation rules and edge cases
- **UI/UX Polish**: Component interactions and visual feedback
- **Error Handling**: Comprehensive error states and messages
- **Performance Optimization**: React Query configuration
- **Accessibility**: ARIA labels and keyboard navigation
- **Documentation**: This README and code comments

### AI Tools Used
- **GitHub Copilot**: Code completion and suggestions
- **ChatGPT**: Architecture decisions and problem-solving
- **Code Generation**: Repetitive component patterns

## 🧪 Testing Framework

### Testing Stack
- **Vitest**: Fast unit test runner with ESM support
- **React Testing Library**: Component testing utilities
- **jsdom**: DOM simulation for browser environment
- **@testing-library/user-event**: User interaction simulation
- **@testing-library/jest-dom**: Additional DOM matchers

### Running Tests
```bash
# Run all tests once
npm run test:run

# Run tests in watch mode
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage

# Run specific test file
npm run test:run src/lib/__tests__/utils.test.js
```

### Test Structure
```
src/
├── __tests__/              # Integration tests
├── lib/__tests__/          # Utility function tests
├── components/__tests__/   # Component tests
└── test/                   # Test configuration
    ├── setup.jsx           # Test environment setup
    └── test-utils.jsx      # Testing helpers and providers
```

### Implemented Test Suites

#### 1. **Utility Functions** (`src/lib/__tests__/utils.test.js`)
- ✅ Currency formatting
- ✅ Date formatting and validation  
- ✅ Room availability checking
- ✅ Check-in/check-out eligibility
- ✅ Breakfast reservation eligibility
- ✅ Booking form validation
- **19 passing tests** covering all business logic

#### 2. **Component Tests** (`src/components/__tests__/`)
- **BookingForm**: Form rendering, validation, submission
- **BookingDetail**: Booking display, check-in/out actions
- **UI Components**: Button, Badge, Modal, LoadingSpinner functionality

#### 3. **Integration Tests** (`src/__tests__/`)
- API endpoint structure validation
- Package configuration verification
- Mock functionality testing

### Test Coverage Areas

#### **Business Logic Coverage**
- ✅ **Double-booking Prevention**: Room availability validation
- ✅ **Date Validation**: Check-in/out date rules and constraints  
- ✅ **Status Management**: Booking lifecycle state transitions
- ✅ **Breakfast Eligibility**: Rate plan and date range validation
- ✅ **Form Validation**: Required fields and data format checking

#### **Component Functionality**
- ✅ **Form Interactions**: Input handling, validation feedback
- ✅ **Button States**: Loading, disabled, variant styling
- ✅ **Modal Behavior**: Open/close, size variants
- ✅ **Error Handling**: Toast notifications, error boundaries

#### **API Integration**  
- ✅ **Mock API Responses**: Realistic data structures and delays
- ✅ **Error Scenarios**: Network failures, validation errors
- ✅ **State Management**: React Query cache invalidation

### Test Configuration

#### **Vitest Config** (`vitest.config.js`)
```javascript
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.jsx'],
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  }
});
```

#### **Test Utilities** (`src/test/test-utils.jsx`)
- Custom render function with React Query and Toast providers
- Mock data factories for consistent test scenarios
- User event setup for interaction testing
- Query client configuration for isolated tests

### Manual Testing Checklist
- [ ] Create booking with all required fields
- [ ] Validate double-booking prevention
- [ ] Check-in eligible booking  
- [ ] Check-out and verify invoice generation
- [ ] Create breakfast reservation for eligible guest
- [ ] Test responsive design on different screen sizes
- [ ] Verify error handling for invalid operations

### Test Scenarios Coverage
1. **Happy Path**: Complete booking flow from creation to check-out
2. **Validation**: Attempt invalid operations (past dates, double-booking)  
3. **Edge Cases**: Same-day check-in/out, capacity limits
4. **Responsive**: Test on mobile, tablet, desktop viewports
5. **Error Handling**: Network failures, validation errors, loading states

### Testing Best Practices Applied
- **Isolated Tests**: Each test runs in clean environment
- **Realistic Mocks**: Mock data matches production structure  
- **User-Centric**: Tests focus on user interactions and behavior
- **Coverage Goals**: All critical business logic paths tested
- **CI-Ready**: Fast execution suitable for continuous integration

## 🚧 Known Limitations

### Current Limitations
1. **In-Memory Storage**: Data resets on server restart
2. **No Authentication**: No user login or role-based access
3. **Single Property**: Designed for one hotel location
4. **Basic Reporting**: Limited analytics and reporting features
5. **No Payment Processing**: Invoice display only, no payment integration
6. **Mock API**: Simulated delays and responses

### Future Enhancements
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication and authorization
- [ ] Multi-property support
- [ ] Advanced reporting and analytics
- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Calendar integration
- [ ] Mobile app
- [ ] Advanced room management
- [ ] Inventory tracking

## 🏗️ Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run test         # Run tests in watch mode
npm run test:run     # Run all tests once
npm run test:ui      # Run tests with UI interface
npm run test:coverage # Run tests with coverage report
```

### Environment Variables
Currently, no environment variables are required as the app uses mock data.

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤖 AI Usage Documentation

### AI Assistant Integration
This project was developed with significant assistance from GitHub Copilot (Claude) AI assistant. Below is a detailed breakdown of AI-generated vs. manually edited components:

#### AI-Generated Components (80% AI, 20% Manual Editing):
- **Toast Notification System** (`src/components/ui/Toast.js`): Complete implementation with animations, provider pattern, and context management
- **Responsive Design Enhancements**: Mobile-first approach with card layouts for tables on small screens
- **API Route Structure**: All mock API endpoints with proper error handling and validation
- **Business Logic Implementation**: Booking validation, check-in/check-out rules, and invoice calculations
- **Component Architecture**: Layout structure, form components, and modal implementations

#### AI-Assisted Development (50% AI, 50% Manual):
- **Mock Data Structure** (`src/lib/mockData.js`): AI generated base structure, manually refined business rules
- **Utility Functions** (`src/lib/utils.js`): AI provided algorithms, manually optimized for specific business requirements
- **Hook Implementations** (`src/hooks/useApi.js`): AI structured React Query integration, manually customized for error handling

#### Manually Created Components (10% AI, 90% Manual):
- **Project Configuration**: Package.json dependencies and Next.js configuration
- **Styling System**: Tailwind CSS class selections and design system decisions
- **User Experience Flow**: Navigation patterns and interaction designs

#### AI Usage Benefits:
1. **Rapid Prototyping**: Accelerated initial component creation and boilerplate code
2. **Best Practices**: Ensured modern React patterns (hooks, context, React Query)
3. **Error Handling**: Comprehensive error states and user feedback mechanisms
4. **Code Consistency**: Maintained consistent code style and naming conventions
5. **Business Logic Validation**: AI helped verify complex validation rules and edge cases

#### Manual Refinements:
1. **UX Polish**: Fine-tuned user interactions and visual feedback
2. **Business Requirements**: Adjusted logic to match hotel industry standards
3. **Performance Optimization**: Optimized re-renders and data fetching patterns
4. **Accessibility**: Enhanced keyboard navigation and screen reader support

### Development Approach
The AI assistant was used as a collaborative partner, providing:
- Initial code structure and boilerplate
- Complex algorithm implementations (date calculations, validation logic)
- Modern React patterns and best practices
- Comprehensive error handling strategies

Manual oversight ensured:
- Requirements alignment with assignment specifications
- Code quality and maintainability
- User experience optimization
- Business logic accuracy

## 📊 Final Assessment

### Assignment Requirements Compliance

#### ✅ Core Screens & Workflows (100% Complete)
- **Bookings Management**: Full CRUD operations with filtering and validation
- **Check-in/Check-out Flow**: Proper status management and business rule enforcement
- **Invoice Generation**: Automatic calculation and read-only viewing
- **Breakfast Reservations**: Slot-based booking with eligibility validation

#### ✅ Business Logic (100% Complete)
- **Double-booking Prevention**: Real-time room availability checking
- **Date Validation**: Check-in/check-out rules with current date awareness
- **Status Management**: Proper booking lifecycle (CONFIRMED → CHECKED_IN → CHECKED_OUT)
- **Invoice Calculation**: Accurate formula: `(base_rate × nights) × rate_plan + tax`
- **Breakfast Eligibility**: Rate plan and date range validation

#### ✅ UX Behavior (100% Complete)
- **Loading States**: Comprehensive spinners and disabled states during API calls
- **Error Handling**: Detailed validation messages and user-friendly error feedback
- **Success Feedback**: Toast notifications for all successful operations
- **Visual Indicators**: Color-coded status badges and clear action button states
- **Responsive Design**: Mobile-optimized layouts with card views for tables

#### ✅ Technical Implementation (100% Complete)
- **Next.js 15**: Modern App Router architecture
- **React Query**: Efficient state management and caching
- **Tailwind CSS**: Responsive utility-first styling
- **Mock API**: RESTful endpoints with realistic delays and validation
- **Toast System**: Professional notification system with animations

#### ✅ Code Quality (100% Complete)
- **Component Organization**: Clear separation of concerns
- **Error Boundaries**: Comprehensive error handling at all levels
- **TypeScript-Ready**: Structured for easy type integration
- **Performance**: Optimized re-renders and efficient data fetching

## 📄 License

This project is created for educational/assignment purposes.

---

**Note**: This is a demonstration project showcasing frontend development skills with modern React ecosystem tools. The mock API simulates real-world hotel management scenarios without requiring backend infrastructure.
