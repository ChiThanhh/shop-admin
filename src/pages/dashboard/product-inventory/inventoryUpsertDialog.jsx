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

export function InventoryUpsertDialog({ open, onClose, onSubmit, initialData = [] }) {
  const [formData, setFormData] = useState([]);

  useEffect(() => {
    if (initialData.length > 0) {
      setFormData(initialData.map(item => ({
        ...item,
        available_qty: item.available_qty || 0,
        reserved_qty: item.reserved_qty || 0
      })));
    } else {
      setFormData([]);
    }
  }, [initialData]);

  const handleChange = (index, name, value) => {
    setFormData(prev => {
      const newData = [...prev];
      newData[index][name] = value;
      return newData;
    });
  };

  const handleSubmit = () => {
    onSubmit(formData);
    onClose();
  };

  return (
    <Dialog open={open} handler={onClose} size="lg">
      <DialogHeader>Nhập số lượng cho nhiều sản phẩm</DialogHeader>
      <DialogBody divider className="flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
        {formData.map((item, index) => (
          <div key={index} className="border p-3 rounded-lg">
            <Typography variant="small" className="font-bold">
              {item.product?.name} - {item.variant?.sku} ({item.warehouse?.name})
            </Typography>
            <div className="mt-2 flex gap-4">
              <Input
                type="number"
                label="Số lượng có sẵn"
                value={item.available_qty}
                onChange={(e) => handleChange(index, "available_qty", e.target.value)}
              />
              <Input
                type="number"
                label="Số lượng đã đặt"
                value={item.reserved_qty}
                onChange={(e) => handleChange(index, "reserved_qty", e.target.value)}
              />
            </div>
          </div>
        ))}
      </DialogBody>
      <DialogFooter>
        <Button variant="text" color="red" onClick={onClose}>
          Hủy
        </Button>
        <Button variant="gradient" color="green" onClick={handleSubmit}>
          Nhập tất cả
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

