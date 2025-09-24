import { createContext, useContext, useState, useCallback } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Button,
  Typography,
} from "@material-tailwind/react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [resolver, setResolver] = useState(null);

  const confirm = useCallback((msg) => {
    setMessage(msg);
    setOpen(true);
    return new Promise((resolve) => {
      setResolver(() => resolve);
    });
  }, []);

  const handleClose = () => {
    setOpen(false);
    if (resolver) resolver(false);
  };

  const handleConfirm = () => {
    setOpen(false);
    if (resolver) resolver(true);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog open={open} handler={handleClose}>
        <DialogHeader className="text-lg">Xác nhận</DialogHeader>
        <DialogBody divider>
          <Typography>{message}</Typography>
        </DialogBody>
        <DialogFooter>
          <Button variant="text" color="red" onClick={handleClose} className="mr-2">
            Hủy
          </Button>
          <Button variant="gradient" color="green" onClick={handleConfirm}>
            Đồng ý
          </Button>
        </DialogFooter>
      </Dialog>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
