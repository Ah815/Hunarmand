import Config from 'react-native-config';

export const API_URL = Config.API_URL || 'http://10.0.2.2:5000/api';
export const SOCKET_URL = Config.SOCKET_URL || 'http://10.0.2.2:5000';

export const BOOKING_STATUS_LABEL = {
  CUSTOMER_SELECTED: 'Waiting for payment', PAYMENT_PENDING: 'Processing payment', PAYMENT_HELD: 'Payment held',
  CONFIRMED: 'Confirmed', VENDOR_ON_THE_WAY: 'Vendor on the way', VENDOR_ARRIVED: 'Vendor arrived',
  WORK_IN_PROGRESS: 'Work in progress', WORK_COMPLETED: 'Work finished', PROOF_SUBMITTED: 'Awaiting your confirmation',
  ADMIN_REVIEW: 'Payment under review', PAYMENT_RELEASED: 'Payment released', COMPLETED: 'Completed',
  CANCELLED: 'Cancelled', DISPUTED: 'In dispute', REFUNDED: 'Refunded',
};
export const ACTION_LABEL = {
  'start-trip': 'Start trip', arrive: "I've arrived", 'start-work': 'Start work', 'complete-work': 'Mark work complete',
  'submit-proof': 'Upload proof', 'confirm-completion': 'Confirm & close job', cancel: 'Cancel booking',
  'begin-payment': 'Pay now', 'confirm-cod': 'Confirm (pay cash later)',
};
export const PAYMENT_METHODS = [
  { id: 'JAZZCASH', label: 'JazzCash', icon: 'smartphone' },
  { id: 'EASYPAISA', label: 'Easypaisa', icon: 'smartphone' },
  { id: 'COD', label: 'Cash on delivery', icon: 'banknote' },
];
export const DISPUTE_REASONS = [
  { id: 'WORK_NOT_COMPLETED', label: 'Work not completed' }, { id: 'POOR_QUALITY', label: 'Poor quality' },
  { id: 'VENDOR_DID_NOT_ARRIVE', label: 'Vendor did not arrive' }, { id: 'WRONG_SERVICE', label: 'Wrong service' },
  { id: 'UNAUTHORIZED_CHARGES', label: 'Additional unauthorized charges' }, { id: 'DAMAGE_CAUSED', label: 'Damage caused' }, { id: 'OTHER', label: 'Other' },
];
