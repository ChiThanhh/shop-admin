import { useEffect, useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Input,
  Button,
  Typography,
} from "@material-tailwind/react";

export function PriceUpsertDialog({ open, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    list_amount: "",
    currency: "VND",
  });

  useEffect(() => {
    if (initialData) {
      const raw = initialData.list_amount;
      const numeric = typeof raw === "number" ? raw : Number(String(raw || "").replace(/\D/g, ""));
      const formatted = Number.isFinite(numeric) && numeric > 0
        ? new Intl.NumberFormat("vi-VN").format(numeric)
        : "";
      setFormData((prev) => ({
        ...prev,
        ...initialData,
        list_amount: formatted,
        currency: initialData.currency || "VND",
      }));
    } else {
      setFormData({ list_amount: "", currency: "VND" });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "list_amount") {
      const digits = String(value).replace(/\D/g, "");
      if (!digits) {
        setFormData((prev) => ({ ...prev, list_amount: "" }));
        return;
      }
      const numeric = Number(digits);
      const formatted = new Intl.NumberFormat("vi-VN").format(numeric);
      setFormData((prev) => ({ ...prev, list_amount: formatted }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = () => {
    const rawAmount = Number(String(formData.list_amount || "").replace(/\D/g, "")) || 0;
    const payload = { ...formData, list_amount: rawAmount };
    onSubmit(payload);
    onClose();
  };

  return (
    <Dialog open={open} handler={onClose}>
      <DialogHeader className="text-lg">
        Cập nhật giá      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Giá cập nhật
          </Typography>
          <Input
            name="list_amount"
            label="Nhập giá"
            value={formData.list_amount}
            onChange={handleChange}
            inputMode="numeric"
            placeholder="Ví dụ: 1.500.000"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // chặn xuống dòng
                handleSubmit();
              }
            }}

          />
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Đơn vị tiền tệ
          </Typography>
          <Input
            name="currency"
            label="Nhập đơn vị tiền tệ"
            value={formData.currency}
            onChange={handleChange}
          />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="text" color="red" onClick={onClose} className="mr-1">
          Hủy
        </Button>
        <Button variant="gradient" color="green" onClick={handleSubmit} >
          {initialData ? "Cập nhật" : "Tạo mới"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
