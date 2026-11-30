/**
 * Configuration for Barangay Management System modules.
 *
 * Field tuple structure:
 * [0] name     {string}   - Database/form field key
 * [1] label    {string}   - Human-readable UI label
 * [2] type     {string}   - Input type ('text' | 'number' | 'date' | 'select')
 * [3] required {boolean}  - Optional flag indicating if the field is mandatory
 * [4] options  {string[]} - Optional array of choices (applicable when type === 'select')
 */
export const MODULES = {
  // ============================================================================
  // 1. RESIDENTS PROFILE
  // ============================================================================
  residents: {
    label: 'Residents',
    fields: [
      ['resident_code', 'Resident code', 'text', true],
      ['first_name', 'First name', 'text', true],
      ['middle_name', 'Middle name', 'text', false],
      ['last_name', 'Last name', 'text', true],
      ['birth_date', 'Birth date', 'date', true],
      ['sex', 'Sex', 'select', true, ['Male', 'Female']],
      [
        'civil_status',
        'Civil status',
        'select',
        true,
        ['Single', 'Married', 'Widowed', 'Separated', 'Divorced'],
      ],
      [
        'purok',
        'Purok',
        'select',
        true,
        ['Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5'],
      ],
      ['occupation', 'Occupation', 'text', false],
      [
        'voter_status',
        'Voter status',
        'select',
        false,
        ['Registered', 'Not registered'],
      ],
      ['contact_number', 'Contact no.', 'text'],
    ],
  },

  // ============================================================================
  // 2. FINANCIAL TRANSACTIONS
  // ============================================================================
  transactions: {
    label: 'Transactions',
    fields: [
      ['code', 'Reference no.', 'text', true],
      [
        'type',
        'Type',
        'select',
        true,
        ['Collection', 'Official Receipt', 'Disbursement'],
      ],
      ['resident_name', 'Resident', 'text', true],
      ['amount', 'Amount (₱)', 'number', true],
      ['record_date', 'Date', 'date', true],
    ],
  },

  // ============================================================================
  // 3. CERTIFICATES & CLEARANCES
  // ============================================================================
  certificates: {
    label: 'Certificates & Clearances',
    fields: [
      ['code', 'Control no.', 'text', true],
      [
        'type',
        'Type',
        'select',
        true,
        [
          'Barangay Clearance',
          'Certificate of Residency',
          'Certificate of Indigency',
          'Good Moral',
          'First-Time Jobseeker',
        ],
      ],
      ['resident_name', 'Resident', 'text', true],
      ['purpose', 'Purpose', 'text'],
      ['record_date', 'Date issued', 'date', true],
    ],
  },

  // ============================================================================
  // 4. COMPLAINTS & BLOTTER
  // ============================================================================
  complaints: {
    label: 'Complaints & Blotter',
    fields: [
      ['code', 'Case no.', 'text', true],
      ['complainant', 'Complainant', 'text', true],
      ['respondent', 'Respondent', 'text'],
      ['nature', 'Nature of case', 'text', true],
      ['record_date', 'Date filed', 'date', true],
      [
        'status',
        'Status',
        'select',
        true,
        ['Open', 'Under Mediation', 'Settled', 'Escalated'],
      ],
    ],
  },

  // ============================================================================
  // 5. PERMITS & APPLICATIONS
  // ============================================================================
  permits: {
    label: 'Permits & Applications',
    fields: [
      ['code', 'Permit no.', 'text', true],
      [
        'type',
        'Type',
        'select',
        true,
        [
          'Business Clearance',
          'Building / Renovation',
          'Event',
          'Tricycle / Transport',
        ],
      ],
      ['applicant', 'Applicant', 'text', true],
      ['business_or_project_name', 'Business or Project Name', 'text', true],
      ['location_purok', 'Location', 'text', true],
      ['application_date', 'Application Date', 'date', true],
      ['expiry', 'Expiry date', 'date'],
      ['status', 'Status', 'select', true, ['Pending', 'Approved', 'Expired']],
    ],
  },
};