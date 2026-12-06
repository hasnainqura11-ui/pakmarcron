import { createContext, useContext, useState, type ReactNode } from 'react';
import { soundEngine } from '../utils/soundEngine';

interface BookingModalOptions {
  preferredDate?: string;
  serviceType?: string;
}

interface BookingModalContextValue {
  isOpen: boolean;
  preselectedDate?: string;
  preselectedService?: string;
  openBookingModal: (options?: BookingModalOptions) => void;
  closeBookingModal: () => void;
}

const BookingModalContext = createContext<BookingModalContextValue | undefined>(undefined);

export function BookingModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedDate, setPreselectedDate] = useState<string | undefined>(undefined);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);

  const openBookingModal = (options?: BookingModalOptions) => {
    soundEngine.playKeyClick(6);
    if (options?.preferredDate) {
      setPreselectedDate(options.preferredDate);
    }
    if (options?.serviceType) {
      setPreselectedService(options.serviceType);
    }
    setIsOpen(true);
  };

  const closeBookingModal = () => {
    soundEngine.playToggleClick(false);
    setIsOpen(false);
  };

  return (
    <BookingModalContext.Provider
      value={{
        isOpen,
        preselectedDate,
        preselectedService,
        openBookingModal,
        closeBookingModal,
      }}
    >
      {children}
    </BookingModalContext.Provider>
  );
}

export function useBookingModal() {
  const ctx = useContext(BookingModalContext);
  if (!ctx) {
    throw new Error('useBookingModal must be used within BookingModalProvider');
  }
  return ctx;
}
