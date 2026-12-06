import React from 'react';
import Badge from './Badge';
import { BOOKING_STATUS_LABEL } from '../config/constants';

const TONE = {
  COMPLETED: 'success', PAYMENT_RELEASED: 'success', CONFIRMED: 'success',
  CANCELLED: 'danger', DISPUTED: 'danger', REFUNDED: 'danger',
  VENDOR_ON_THE_WAY: 'accent', VENDOR_ARRIVED: 'accent', WORK_IN_PROGRESS: 'accent', PROOF_SUBMITTED: 'accent', ADMIN_REVIEW: 'accent',
};
export default function StatusBadge({ status }) {
  return <Badge label={BOOKING_STATUS_LABEL[status] || status} tone={TONE[status] || 'neutral'} />;
}
