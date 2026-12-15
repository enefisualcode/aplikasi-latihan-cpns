import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";

export default function Modal({ onClose, children, kelas = "" }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return createPortal(
    <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div className={`card ${kelas}`.trim()} role="dialog" aria-modal="true"
        initial={{ opacity: 0, y: 18, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}>
        {children}
      </motion.div>
    </motion.div>,
    document.body
  );
}
