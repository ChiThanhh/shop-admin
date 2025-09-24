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

export function InventoryUpsertDialog({ open, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({

    available_qty: "",
    reserved_qty: "",

  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ warehouse: "", variant: "", available_qty: "", reserved_qty: "", product: "" });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    onSubmit(formData);
    onClose();
  };

  return (
    <Dialog open={open} handler={onClose}>
      <DialogHeader className="text-lg">
        Nhập số lượng kho
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tên kho
          </Typography>
          <Input
            name="warehouse"
            label="Nhập tên kho"
            disabled
            value={formData.warehouse?.name}
            onChange={handleChange}

          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Sản phẩm
          </Typography>
          <Input
            name="product"
            label="Nhập sản phẩm"
            value={formData.product?.name}
            onChange={handleChange}
            disabled

          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Biến thể
          </Typography>
          <Input
            name="variant"
            label="Nhập biến thể"
            value={formData.variant?.sku}
            onChange={handleChange}
            disabled

          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Số lượng
          </Typography>
          <Input
            name="available_qty"
            label="Nhập số lượng có sẵn"
            type="number"
            value={formData.available_qty}
            onChange={handleChange}
          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Số lượng đã đặt
          </Typography>
          <Input
            name="reserved_qty"
            label="Nhập số lượng đã đặt"
            type="number"
            value={formData.reserved_qty}
            onChange={handleChange}
          />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="text" color="red" onClick={onClose} className="mr-1">
          Hủy
        </Button>
        <Button variant="gradient" color="green" onClick={handleSubmit}>
          Nhập
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
