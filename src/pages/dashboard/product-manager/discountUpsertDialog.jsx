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
  Checkbox,
} from "@material-tailwind/react";
import api from "@/lib/api";
import { getListProductvariant } from "@/services/productVariantService";

export function DiscountUpsertDialog({ open, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    name: "",
    discount_type: "percent", // "percent" hoặc "fixed"
    discount_value: "",
    start_date: "",
    end_date: "",
    variant_ids: [], // thêm chỗ để lưu biến thể đã chọn
  });

  const [variants, setVariants] = useState([]);

  // load danh sách variant từ backend
  useEffect(() => {
    const fetchVariants = async () => {
      try {
        const res = await getListProductvariant();
        setVariants(res?.data);
      } catch (err) {
        console.error("Lỗi khi load variants:", err);
      }
    };
    fetchVariants();
  }, []);

  // nếu có dữ liệu ban đầu (chỉnh sửa)
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: "",
        discount_type: "percent",
        discount_value: "",
        start_date: "",
        end_date: "",
        variant_ids: [],
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // handle chọn variant
  const handleVariantChange = (val) => {
    setFormData((prev) => ({
      ...prev,
      variant_ids: prev.variant_ids.includes(val)
        ? prev.variant_ids.filter((id) => id !== val) // bỏ nếu đã chọn
        : [...prev.variant_ids, val], // thêm nếu chưa chọn
    }));
  };

  const handleSubmit = () => {
    onSubmit(formData); // gửi kèm variant_ids
    onClose();
  };

  return (
    <Dialog open={open} handler={onClose} size="lg">
      <DialogHeader className="text-lg">
        {initialData ? "Chỉnh sửa giảm giá" : "Thêm mới giảm giá"}
      </DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        {/* Tên chương trình */}
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Tên chương trình
          </Typography>
          <Input
            name="name"
            label="Nhập tên chương trình"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        {/* Loại giảm giá */}
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Loại giảm giá
          </Typography>
          <Select
            name="discount_type"
            value={formData.discount_type}
            onChange={(val) => setFormData((prev) => ({ ...prev, discount_type: val }))}
          >
            <Option value="percent">Phần trăm (%)</Option>
            <Option value="fixed">Số tiền (VND)</Option>
          </Select>
        </div>

        {/* Giá trị */}
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Giá trị {formData.discount_type === "percent" ? "(%)" : "(VNĐ)"}
          </Typography>
          <Input
            type="number"
            name="discount_value"
            label={formData.discount_type === "percent" ? "Nhập phần trăm (0-100)" : "Nhập số tiền"}
            value={formData.discount_value}
            onChange={handleChange}
            min="0"
            max={formData.discount_type === "percent" ? "100" : undefined}
          />
          {formData.discount_value && formData.discount_type === "fixed" && (
            <div className="mt-1 text-xs text-gray-500">
              Giá trị: {Number(formData.discount_value).toLocaleString('vi-VN')} ₫
            </div>
          )}
        </div>

        {/* Thời gian hiệu lực */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Ngày giờ bắt đầu
            </Typography>
            <Input
              type="datetime-local"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Ngày giờ kết thúc
            </Typography>
            <Input
              type="datetime-local"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Chọn biến thể */}
        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
            Áp dụng cho biến thể ({formData.variant_ids?.length || 0} sản phẩm được chọn)
          </Typography>
          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto border border-gray-200 p-3 rounded-lg bg-gray-50">
            {variants.length === 0 ? (
              <div className="text-center text-gray-500 py-4">Không có sản phẩm nào</div>
            ) : (
              variants.map((v) => (
                <label key={v.variant_id} className="flex items-center gap-3 p-2 hover:bg-white rounded cursor-pointer">
                  <Checkbox
                    value={v.variant_id}
                    checked={formData.variant_ids?.includes(v.variant_id)}
                    onChange={() => handleVariantChange(v.variant_id)}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{v.product_name}</div>
                    <div className="text-xs text-gray-500">
                      SKU: <span className="font-mono">{v.sku}</span> | Giá: {Number(v.price || 0).toLocaleString('vi-VN')} ₫
                    </div>
                  </div>
                </label>
              ))
            )}
          </div>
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
