
import { toast } from "react-toastify";
import Swal from "sweetalert2";

// Toast Notification Settings
const toastOptions = {
  position: "top-right",
  autoClose: 2500,
  theme: "light",
};

// Success Message
export const showSuccess = (message) => {
  toast.success(message, toastOptions);
};

// Error Message
export const showError = (message) => {
  toast.error(message, toastOptions);
};

// Warning Message
export const showWarning = (message) => {
  toast.warning(message, toastOptions);
};

// Information Message
export const showInfo = (message) => {
  toast.info(message, toastOptions);
};

// SweetAlert Confirmation
export const showConfirm = async (title, text, confirmText = "Yes, Continue") => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Cancel",
    reverseButtons: true,
    confirmButtonColor: "#B66A4B",
    cancelButtonColor: "#77736D",
    background: "#FFFFFF",
    color: "#20201F",
  });

  return result.isConfirmed;
};
