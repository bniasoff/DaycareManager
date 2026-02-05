# Daycare Manager Mobile App

A complete mobile daycare management application built with React Native, Expo Router, and Supabase.

## Features

- Child management with full CRUD operations
- Parent information tracking (mother/father)
- Emergency contacts with relationship badges
- Payment tracking with monthly summaries
- Form validation using react-hook-form and zod
- Beautiful UI with consistent theming
- Loading states and error handling
- Confirmation dialogs for destructive actions

## Tech Stack

- **React Native** - Mobile framework
- **Expo** - Development platform
- **Expo Router** - File-based routing
- **TypeScript** - Type safety
- **Supabase** - Backend database
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **date-fns** - Date manipulation
- **Lucide React Native** - Icons

## Project Structure

```
ChildcareNew/
├── app/                          # Expo Router pages
│   ├── _layout.tsx              # Root layout with navigation
│   ├── index.tsx                # Home screen (children list)
│   └── child/
│       └── [id].tsx             # Dynamic child detail page
├── src/
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client
│   │   └── theme.ts             # Theme colors and constants
│   ├── hooks/
│   │   ├── useChildren.ts       # Children CRUD operations
│   │   ├── useParents.ts        # Parents CRUD operations
│   │   ├── useContacts.ts       # Contacts CRUD operations
│   │   └── usePayments.ts       # Payments CRUD operations
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx       # Primary button component
│   │   │   ├── Input.tsx        # Text input with label/error
│   │   │   ├── Card.tsx         # Card container
│   │   │   ├── Modal.tsx        # Bottom sheet modal
│   │   │   ├── Badge.tsx        # Relationship badge
│   │   │   ├── ConfirmDialog.tsx # Delete confirmation
│   │   │   ├── EmptyState.tsx   # Empty list placeholder
│   │   │   └── ErrorMessage.tsx # Error display
│   │   └── forms/
│   │       ├── ChildForm.tsx    # Child create/edit form
│   │       ├── ParentForm.tsx   # Parent create/edit form
│   │       ├── ContactForm.tsx  # Contact create/edit form
│   │       └── PaymentForm.tsx  # Payment create/edit form
│   └── screens/
│       ├── ChildrenScreen.tsx   # Main children list
│       ├── ChildDetailScreen.tsx # Child detail with tabs
│       ├── ParentsTab.tsx       # Parents management
│       ├── ContactsTab.tsx      # Contacts management
│       └── PaymentsTab.tsx      # Payments management
└── supabase_schema.sql          # Database schema

```

## Database Schema

### Tables

1. **children** - Child records
   - id, first_name, last_name, date_of_birth, created_at, updated_at

2. **parents** - Parent records
   - id, child_id, parent_type (mother/father), first_name, last_name, phone
   - UNIQUE constraint on (child_id, parent_type)

3. **contacts** - Emergency contacts
   - id, child_id, first_name, last_name, relationship, phone, notes

4. **payments** - Payment records
   - id, child_id, amount, payment_date, notes

All tables have CASCADE delete when child is deleted.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a Supabase project at https://supabase.com
2. Run the SQL schema from `supabase_schema.sql` in the Supabase SQL editor
3. Get your project URL and anon key from Settings > API

### 3. Configure Environment Variables

Update the `app.json` file with your Supabase credentials:

```json
"extra": {
  "EXPO_PUBLIC_SUPABASE_URL": "your_supabase_url",
  "EXPO_PUBLIC_SUPABASE_ANON_KEY": "your_supabase_anon_key"
}
```

### 4. Run the App

```bash
# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Key Features Explained

### Children Management
- List all children with name, DOB, and age
- Add, edit, and delete children
- Automatic age calculation (years/months)
- Navigate to child details

### Parents Management
- Two-card layout for mother and father
- Add parent information for each type
- Phone numbers (optional)
- Edit and delete functionality

### Contacts Management
- Emergency contacts with relationships
- 11 predefined relationship types + custom option
- Color-coded relationship badges
- Optional phone and notes fields

### Payments Management
- Track all payments with date and amount
- Monthly summary card
- USD currency formatting
- Table layout with sorting by date
- Notes field for payment details

## Form Validation

All forms use react-hook-form with zod validation:

- **Child Form**: Required first/last name, DOB must be past date
- **Parent Form**: Required first/last name, optional phone
- **Contact Form**: Required first/last name/relationship, optional phone/notes
- **Payment Form**: Required positive amount and date, optional notes

## Theme

Consistent color scheme throughout:
- Primary: Indigo (#4F46E5)
- Background: Light Gray (#F9FAFB)
- Card: White (#FFFFFF)
- Border: Gray (#E5E7EB)
- Danger: Red (#DC2626)
- Success: Green (#059669)

Relationship badge colors for 11 different relationships (Aunt, Uncle, Grandmother, etc.)

## Error Handling

- All async operations wrapped in try-catch
- Error messages displayed using ErrorMessage component
- Loading states with ActivityIndicator
- Confirmation dialogs for all delete operations

## License

MIT
