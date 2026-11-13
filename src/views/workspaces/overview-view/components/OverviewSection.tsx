'use client';

import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ComponentProps, ReactNode } from 'react';

import { Link } from '@/shared/i18n/navigation';
import { Button } from '@/shared/ui/button';

import styles from './OverviewSection.module.scss';

// ==================== TYPES ====================

interface OverviewSectionProps {
  id: string;
  title: string;
  meta?: ReactNode;
  action?: { label: string; href: ComponentProps<typeof Link>['href'] };
  headerEnd?: ReactNode;
  className?: string;
  children: ReactNode;
}

// ==================== SECTION ====================

export function OverviewSection({
  id,
  title,
  meta,
  action,
  headerEnd,
  className,
  children,
}: OverviewSectionProps) {
  return (
    <section
      className={`${styles.section} ${className ?? ''}`}
      aria-labelledby={id}
    >
      <div className={styles.header}>
        <h2 id={id}>{title}</h2>
        {meta && <span className={styles.meta}>{meta}</span>}
        {action && (
          <Link href={action.href} className={styles.action}>
            {action.label}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
        {headerEnd}
      </div>
      {children}
    </section>
  );
}

// ==================== FEEDBACK ====================

export function SectionFeedback({
  loading,
  error,
  onRetry,
  rows = 3,
}: {
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  rows?: number;
}) {
  const t = useTranslations('workspace.overview');

  if (loading) {
    return (
      <div className={styles.skeleton} aria-label={t('loading')} role="status">
        {Array.from({ length: rows }, (_, index) => (
          <span key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.feedback} role="alert">
        <span>{t('loadError')}</span>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t('retry')}
        </Button>
      </div>
    );
  }

  return null;
}

export function SectionEmpty({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}
