import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useBookingModal } from '../context/BookingModalContext';
import { AppointmentBookingForm } from './AppointmentBookingForm';

export function BookingModal() {
  const { isOpen, preselectedDate, preselectedService, closeBookingModal } = useBookingModal();

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeBookingModal();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, closeBookingModal]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Site Survey & Equipment Booking Modal"
        >
          {/* Translucent dark frosted glass backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeBookingModal}
            className="fixed inset-0 bg-[#061830]/65 backdrop-blur-md"
          />

          {/* Translucent high-legibility frosted glass form shell */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl my-auto max-h-[90vh] overflow-y-auto rounded-[28px] bg-white/88 backdrop-blur-xl border border-white/60 shadow-2xl p-3 sm:p-5"
          >
            <button
              type="button"
              onClick={closeBookingModal}
              aria-label="Close booking popup"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 w-9 h-9 rounded-full bg-slate-900/10 hover:bg-slate-900/20 text-slate-800 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <AppointmentBookingForm
              preselectedDate={preselectedDate}
              preselectedService={preselectedService}
              inModal
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
