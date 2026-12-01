"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const LOADER_NAMES = [
  "Rudresh Patel",
  "রুদ্রেশ প্যাটেল",
  "રુદ્રેશ પટેલ",
  "ਰੁਦਰੇਸ਼ ਪਟੇਲ",
  "ରୁଦ୍ରେଶ ପଟେଲ",
  "రుద్రేశ్ పటేల్",
  "ರुद್ರೇಶ್ ಪಟೇಲ್",
  "രുദ്രേഷ് പട്ടേൽ",
  "ருத்ரேஷ் படேல்",
  "Рудреш Патель",
  "Ρουντρέш Πατέλ",
  "ルドレシュ・パテル",
  "루드레시 파텔",
  "鲁德雷什·帕特尔",
  "רודרש פאטל",
  "รูเดรช พาเทล",
  "რუდრეშ პატელი",
];

export default function PortfolioLoader({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [nameIndex, setNameIndex] = useState(0);

  useEffect(() => {
    const nameTimer = window.setInterval(() => {
      setNameIndex((current) => (current + 1) % LOADER_NAMES.length);
    }, 500);
    const loadingTimer = window.setTimeout(() => setIsLoading(false), 4000);

    return () => {
      window.clearInterval(nameTimer);
      window.clearTimeout(loadingTimer);
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {isLoading ? (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
            aria-label="Loading Rudresh Patel portfolio"
            role="status"
          >
            <div className="text-center">
              <motion.p
                key={LOADER_NAMES[nameIndex]}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="loader-name-flash px-6 text-3xl font-semibold tracking-[-0.04em] text-[#f4f4ee] sm:text-5xl"
              >
                {LOADER_NAMES[nameIndex]}
              </motion.p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: isLoading ? 0 : 1 }} transition={{ duration: 0.65, delay: 0.1 }}>
        {children}
      </motion.div>
    </>
  );
}
