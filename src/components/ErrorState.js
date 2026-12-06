import React from 'react';
import EmptyState from './EmptyState';

export default function ErrorState({ error, onRetry }) {
  return <EmptyState title="Something went wrong" subtitle={error?.message || 'Please try again.'} actionLabel={onRetry ? 'Retry' : undefined} onAction={onRetry} />;
}
