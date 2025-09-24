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

export function ColorUpsertDialog({ open, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    name: "",
    sort_order: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ code: "", sort_order: "" });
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
        {initialData ? "Chỉnh sửa màu sắc" : "Thêm mới màu sắc"}
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tên màu sắc
          </Typography>
          <Input
            name="name"
            label="Nhập tên"
            value={formData.name}
            onChange={handleChange}

          />
        </div>
       
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Mã màu sắc
          </Typography>
          <Input
            name="hex_code"
            label="Nhập mã màu sắc"
            value={formData.hex_code}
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
