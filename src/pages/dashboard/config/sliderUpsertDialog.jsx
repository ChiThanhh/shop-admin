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
} from "@material-tailwind/react";

export function SliderUpsertDialog({ open, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    sort_order: 0,
    img_url: null,
  });


  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        sort_order: initialData.sort_order || 0,
        img_url: initialData.img_url || null,
      });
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
        {initialData ? "Chỉnh sửa slider" : "Thêm mới slider"}
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tiêu đề
          </Typography>
          <Input
            name="title"
            label="Nhập tiêu đề slider"
            value={formData.title}
            onChange={handleChange}
            className="uppercase"

          />
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Mô tả
          </Typography>
          <Textarea
            name="description"
            label="Nhập mô tả"
            value={formData.description}
            onChange={handleChange}
          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Sắp xếp
          </Typography>
          <Input
            name="sort_order"
            label="Nhập sắp xếp"
            type="number"
            value={formData.sort_order}
            onChange={handleChange}

          />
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
                  setFormData((prev) => ({ ...prev, img_url: file }));
                }
              }}
            />
          </Button>

          {formData.img_url && (
            <div className="mt-2">
              <img
                src={typeof formData.img_url === "string" ? formData.img_url : URL.createObjectURL(formData.img_url)}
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
