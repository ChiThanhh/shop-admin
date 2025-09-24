import { useEffect, useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Input,
  Button,
  Typography,
  Select,
  Option,
} from "@material-tailwind/react";

export function CategoryUpsertDialog({ open, onClose, onSubmit, initialData ,categories}) {
  const [formData, setFormData] = useState({
    name: "",
    parent_id: "",
    slug: "",
    sort_order: "",
    level: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ code: "", name: "", slug: "", sort_order: "", level: "" });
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
        {initialData ? "Chỉnh sửa danh mục" : "Thêm mới danh mục"}
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tên danh mục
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
            Thuộc danh mục cha
          </Typography>
          <Select
            name="parent_id"
            label="Chọn danh mục cha"
            value={formData.parent_id}
            onChange={(value) => setFormData((prev) => ({ ...prev, parent_id: value }))}
          >
            {categories.map((category) => (
              <Option key={category.category_id} value={category.category_id}>
                {category.name}
              </Option>
            ))}
          </Select>
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Slug
          </Typography>
          <Input
            name="slug"
            label="Nhập slug"
            value={formData.slug}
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
           Cấp bậc
          </Typography>
          <Input
            name="level"
            label="Nhập cấp bậc"
            type="number"
            value={formData.level}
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
