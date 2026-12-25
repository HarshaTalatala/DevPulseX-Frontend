'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface FormModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  submitLabel: string;
  submitDisabled?: boolean;
  /** Resolve to close the dialog; throw to keep it open with what was typed. */
  onSubmit: () => Promise<unknown>;
  /** Shown in place of the form, for example to present a result. */
  result?: React.ReactNode;
  footerStart?: React.ReactNode;
  children: React.ReactNode;
}

/** Dialog shell with the same look as TaskModal and IssueModal. */
export default function FormModal(props: FormModalProps) {
  return <AnimatePresence>{props.open && <Dialog {...props} />}</AnimatePresence>;
}

function Dialog({
  onClose, title, description, submitLabel, submitDisabled, onSubmit, result, footerStart, children,
}: FormModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit();
    } catch {
      // The page already showed the error; keep the dialog open
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        role="dialog"
        aria-modal
        aria-label={title}
        className="relative w-full max-w-lg max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-white/10 bg-white/80 dark:bg-black/40 backdrop-blur-xl shadow-2xl"
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.18),transparent_60%)]" />

        <div className="relative p-6 sm:p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h2>
              {description && <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {result ? (
            <div className="space-y-4">
              {result}
              <div className="pt-4 flex items-center justify-end">
                <Button type="button" onClick={onClose}>Done</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {children}
              <div className="pt-4 flex items-center justify-end gap-3">
                {footerStart && <div className="mr-auto">{footerStart}</div>}
                <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                <Button type="submit" isLoading={submitting} disabled={submitDisabled}>{submitLabel}</Button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
