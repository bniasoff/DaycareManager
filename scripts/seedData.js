const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://wkdjsvciamugtiidqafa.supabase.co';
const supabaseAnonKey = 'sb_publishable_VhNtFhqmUJxE2Lxxyl9GmA_FW7hMbA4';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const sampleChildren = [
  { first_name: 'Emma', last_name: 'Johnson', date_of_birth: '2020-03-15' },
  { first_name: 'Liam', last_name: 'Williams', date_of_birth: '2019-07-22' },
  { first_name: 'Olivia', last_name: 'Brown', date_of_birth: '2021-01-10' },
  { first_name: 'Noah', last_name: 'Davis', date_of_birth: '2020-09-05' },
  { first_name: 'Ava', last_name: 'Miller', date_of_birth: '2019-11-30' },
  { first_name: 'Ethan', last_name: 'Wilson', date_of_birth: '2021-06-18' },
  { first_name: 'Sophia', last_name: 'Moore', date_of_birth: '2020-04-25' },
  { first_name: 'Mason', last_name: 'Taylor', date_of_birth: '2019-12-08' },
  { first_name: 'Isabella', last_name: 'Anderson', date_of_birth: '2021-02-14' },
  { first_name: 'Lucas', last_name: 'Thomas', date_of_birth: '2020-08-20' },
];

const relationships = ['Aunt', 'Uncle', 'Grandmother', 'Grandfather', 'Sibling', 'Friend', 'Neighbor', 'Guardian', 'Doctor', 'Teacher'];

async function seedDatabase() {
  console.log('Starting database seeding...');

  try {
    // Insert children
    console.log('Inserting children...');
    const { data: children, error: childrenError } = await supabase
      .from('children')
      .insert(sampleChildren)
      .select();

    if (childrenError) throw childrenError;
    console.log(`✓ Inserted ${children.length} children`);

    // Insert parents for each child
    console.log('Inserting parents...');
    const parents = children.flatMap((child, index) => [
      {
        child_id: child.id,
        parent_type: 'mother',
        first_name: ['Sarah', 'Jennifer', 'Emily', 'Jessica', 'Amanda', 'Michelle', 'Ashley', 'Nicole', 'Rachel', 'Melissa'][index],
        last_name: child.last_name,
        phone: `555-${String(1000 + index * 11).padStart(4, '0')}`,
      },
      {
        child_id: child.id,
        parent_type: 'father',
        first_name: ['Michael', 'David', 'James', 'Robert', 'John', 'William', 'Richard', 'Joseph', 'Thomas', 'Christopher'][index],
        last_name: child.last_name,
        phone: `555-${String(2000 + index * 11).padStart(4, '0')}`,
      },
    ]);

    const { data: insertedParents, error: parentsError } = await supabase
      .from('parents')
      .insert(parents)
      .select();

    if (parentsError) throw parentsError;
    console.log(`✓ Inserted ${insertedParents.length} parents`);

    // Insert contacts for each child (2-3 contacts per child)
    console.log('Inserting contacts...');
    const firstNames = ['Margaret', 'Linda', 'Patricia', 'Barbara', 'Elizabeth', 'Susan', 'Karen', 'Nancy', 'Betty', 'Helen', 'Sandra', 'Donna', 'Carol', 'Ruth', 'Sharon', 'Dorothy', 'Lisa', 'Nancy', 'Karen', 'Betty', 'Helen', 'Sandra', 'Donna', 'Carol', 'Michelle', 'Emily', 'Jennifer', 'Amanda', 'Stephanie', 'Rebecca'];
    const lastNames = ['Smith', 'Jones', 'Garcia', 'Martinez', 'Rodriguez', 'Lee', 'Walker', 'Hall', 'Allen', 'Young'];

    const contacts = children.flatMap((child, childIndex) => {
      const numContacts = 2 + (childIndex % 2); // 2 or 3 contacts
      return Array.from({ length: numContacts }, (_, i) => ({
        child_id: child.id,
        first_name: firstNames[(childIndex * 3 + i) % firstNames.length],
        last_name: lastNames[childIndex % lastNames.length],
        relationship: relationships[i % relationships.length],
        phone: `555-${String(3000 + childIndex * 100 + i * 10).padStart(4, '0')}`,
        notes: i === 0 ? 'Can pick up child from daycare' : i === 1 ? 'Emergency contact only' : null,
      }));
    });

    const { data: insertedContacts, error: contactsError } = await supabase
      .from('contacts')
      .insert(contacts)
      .select();

    if (contactsError) throw contactsError;
    console.log(`✓ Inserted ${insertedContacts.length} contacts`);

    // Insert payments for each child (3-5 payments per child)
    console.log('Inserting payments...');
    const payments = children.flatMap((child, childIndex) => {
      const numPayments = 3 + (childIndex % 3); // 3-5 payments
      const baseDate = new Date();
      return Array.from({ length: numPayments }, (_, i) => {
        const paymentDate = new Date(baseDate);
        paymentDate.setMonth(baseDate.getMonth() - i);
        return {
          child_id: child.id,
          amount: 800 + (childIndex * 50) + (i * 10), // Varying amounts
          payment_date: paymentDate.toISOString().split('T')[0],
          notes: i === 0 ? 'Current month payment' : i === 1 ? 'Paid in full' : null,
        };
      });
    });

    const { data: insertedPayments, error: paymentsError } = await supabase
      .from('payments')
      .insert(payments)
      .select();

    if (paymentsError) throw paymentsError;
    console.log(`✓ Inserted ${insertedPayments.length} payments`);

    console.log('\n✅ Database seeding completed successfully!');
    console.log(`\nSummary:`);
    console.log(`  - ${children.length} children`);
    console.log(`  - ${insertedParents.length} parents`);
    console.log(`  - ${insertedContacts.length} contacts`);
    console.log(`  - ${insertedPayments.length} payments`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
