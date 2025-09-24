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

export function WarehouseUpsertDialog({ open, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    address: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ code: "", name: "", address: ""});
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
        {initialData ? "Chỉnh sửa kho" : "Thêm mới kho"}
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Mã kho
          </Typography>
          <Input
            name="code"
            label="Nhập mã kho"
            value={formData.code}
            onChange={handleChange}
            className="uppercase"

          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tên kho
          </Typography>
          <Input
            name="name"
            label="Nhập tên kho"
            value={formData.name}
            onChange={handleChange}
            
          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Địa chỉ
          </Typography>
          <Input
            name="address"
            label="Nhập địa chỉ"
            value={formData.address}
            onChange={handleChange}
          />
        </div>

      </DialogBody>
      <DialogFooter>
        <Button variant="text" color="red" onClick={onClose} className="mr-1">
          Hủy
        </Button>
        <Button variant="gradient" color="green" onClick={handleSubmit}>
          {initialData ? "Cập nhật" : "Tạo mới"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
