import { useEffect, useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Input,
  Button,
  Typography,
  Textarea,
  Select,
  Option,
} from "@material-tailwind/react";

export function ReviewUpsertDialog({ open, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    handle: "",
    status: "active",
    image: null,
  });


  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        description: initialData.description || "",
        handle: initialData.handle || "",
        status: initialData.status || "active",
        image: initialData.image || null,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        handle: "",
        status: "active",
        image: null,
      });
    }
  }, [initialData, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleStatusChange = (value) => {
    setFormData((prev) => ({ ...prev, status: value }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.description || !formData.handle) {
      alert("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }
    onSubmit(formData);
  };

  return (
    <Dialog open={open} handler={onClose}>
      <DialogHeader className="text-lg">
        {initialData ? "Chỉnh sửa Top Review" : "Thêm mới Top Review"}
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tên <span className="text-red-500">*</span>
          </Typography>
          <Input
            name="name"
            label="Nhập tên người đánh giá"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Mô tả <span className="text-red-500">*</span>
          </Typography>
          <Textarea
            name="description"
            label="Nhập nội dung đánh giá"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Handle <span className="text-red-500">*</span>
          </Typography>
          <Input
            name="handle"
            label="Nhập handle (vd: @username)"
            value={formData.handle}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Trạng thái
          </Typography>
          <Select
            value={formData.status}
            onChange={handleStatusChange}
            label="Chọn trạng thái"
          >
            <Option value="active">Hoạt động</Option>
            <Option value="inactive">Không hoạt động</Option>
          </Select>
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Hình ảnh
          </Typography>
          <Button variant="outlined" className="w-full" component="label">
            <input
              type="file"
              accept="image/*"
              className="w-full cursor-pointer"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setFormData((prev) => ({ ...prev, image: file }));
                }
              }}
            />
          </Button>

          {formData.image && (
            <div className="mt-2">
              <img
                src={typeof formData.image === "string" ? formData.image : URL.createObjectURL(formData.image)}
                alt="Preview"
                className="max-h-40 object-contain"
              />
            </div>
          )}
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
