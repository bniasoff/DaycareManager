export interface Child {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  notes: string;
  school_year: string;
  created_at: string;
  updated_at: string;
}

export interface Parent {
  id: string;
  child_id: string;
  parent_type: 'mother' | 'father';
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  child_id: string;
  first_name: string;
  last_name: string;
  relationship: string;
  phone: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  child_id: string;
  amount: number;
  payment_date: string;
  notes: string;
  paid: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChildInput {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  notes: string;
  school_year: string;
}

export interface ParentInput {
  child_id: string;
  parent_type: 'mother' | 'father';
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
}

export interface ContactInput {
  child_id: string;
  first_name: string;
  last_name: string;
  relationship: string;
  phone: string;
  notes: string;
}

export interface PaymentInput {
  child_id: string;
  amount: number;
  payment_date: string;
  notes: string;
  paid: boolean;
}
