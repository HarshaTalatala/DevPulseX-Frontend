'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, Clock, Rocket, RotateCcw } from 'lucide-react';
import { useDeliveryMetrics } from '@/hooks/useDashboard';

const formatHours = (hours: number | null): string => {
  if (hours === null) return '—';
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 48) return `${Number(hours.toFixed(1))}h`;
  return `${Number((hours / 24).toFixed(1))}d`;
};

/** The four DORA metrics over the last 30 days, for one project or all visible ones. */
export default function DeliveryMetrics({ projectId }: { projectId?: number }) {
  const { data, isError } = useDeliveryMetrics(projectId);

  const cards = [
    {
      label: 'Deploy frequency',
      value: data ? `${data.deploymentsPerWeek}` : undefined,
      unit: '/ week',
      hint: 'Successful production deployments',
      icon: Rocket,
    },
    {
      label: 'Lead time',
      value: data && formatHours(data.leadTimeHours),
      hint: 'Median, commit to production',
      icon: Clock,
    },
    {
      label: 'Change failure rate',
      value: data && (data.changeFailureRatePercent === null ? '—' : `${data.changeFailureRatePercent}%`),
      hint: data?.deployments ? `${data.failedDeployments} of ${data.deployments} deployments failed` : 'No finished deployments yet',
      icon: AlertTriangle,
    },
    {
      label: 'Recovery time',
      value: data && formatHours(data.recoveryTimeHours),
      hint: 'Median, failure to next success',
      icon: RotateCcw,
    },
  ];

  return (
    <section aria-label="Delivery performance" className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm sm:text-base font-semibold text-black dark:text-white">Delivery performance</h2>
        <span className="text-xs text-gray-600 dark:text-neutral-400">Last 30 days</span>
      </div>
      {isError ? (
        <p className="text-sm text-gray-600 dark:text-neutral-400">Delivery metrics could not be loaded.</p>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {cards.map(({ label, value, unit, hint, icon: Icon }, index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
              className="bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 rounded-lg p-4 sm:p-5 hover:border-gray-400 dark:hover:border-neutral-600 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-gray-600 dark:text-neutral-400 uppercase tracking-wide">{label}</p>
                <Icon className="h-4 w-4 flex-shrink-0 text-gray-500 dark:text-neutral-500" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-black dark:text-white mt-2">
                {value ?? '…'}
                {unit && value !== undefined && <span className="ml-1 text-xs font-medium text-gray-600 dark:text-neutral-400">{unit}</span>}
              </p>
              <p className="text-xs text-gray-600 dark:text-neutral-400 mt-1">{hint}</p>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
