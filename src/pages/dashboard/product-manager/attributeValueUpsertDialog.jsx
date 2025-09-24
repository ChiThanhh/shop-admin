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

export function AttributeValueUpsertDialog({ open, onClose, onSubmit, initialData, dataAttribute }) {
  const [formData, setFormData] = useState({
    attribute_id: "",
    value: "",
    sort_order: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({ attribute_id: "", value: "", sort_order: "" });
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
        {initialData ? "Chỉnh sửa chi tiết thuộc tính" : "Thêm mới chi tiết thuộc tính"}
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tên chi tiết
          </Typography>
          <Input
            name="value"
            label="Nhập tên"
            value={formData.value}
            onChange={handleChange}

          />
        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Thuộc
          </Typography>
          <Select
            label="Chọn thuộc tính"
            value={formData.attribute_id}
            onChange={(val) =>
              setFormData((prev) => ({ ...prev, attribute_id: val }))
            }
          >
            {dataAttribute?.map((attr) => (
              <Option key={attr.attribute_id} value={attr.attribute_id}>
                {attr.name}
              </Option>
            ))}
          </Select>

        </div>
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Sắp xếp
          </Typography>
          <Input
            name="sort_order"
            label="Sắp xếp"
            type="number"
            value={formData.sort_order}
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
