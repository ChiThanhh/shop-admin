import { useEffect, useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Input,
  Button,
  Typography,
  Switch,
} from "@material-tailwind/react";
import { create as createFlashSale, update as updateFlashSale } from "@/services/flashSaleService";
import { toast } from "sonner";

export function FlashSaleUpsertDialog({ open, onClose, initialData, onSaved }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    start_time: "",
    end_time: "",
    is_featured: false,
    banner_url: "",
  });

  useEffect(() => {
    if (initialData) setForm(initialData);
    else
      setForm({
        name: "",
        description: "",
        start_time: "",
        end_time: "",
        is_featured: false,
        banner_url: "",
      });
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSave = async () => {
    try {
      if (initialData) {
        await updateFlashSale(initialData.flash_sale_id, form);
        toast.success("Cập nhật flash sale thành công");
      } else {
        await createFlashSale(form);
        toast.success("Tạo flash sale thành công");
      }
      onSaved && onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Lưu flash sale thất bại");
    }
  };

  return (
    <Dialog open={open} handler={onClose} size="lg">
      <DialogHeader>{initialData ? "Chỉnh sửa Flash Sale" : "Tạo Flash Sale"}</DialogHeader>
      <DialogBody divider className="flex flex-col gap-6 max-h-96 overflow-y-auto">
        <div className="grid grid-cols-1 gap-4">
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">Tên flash sale *</Typography>
            <Input name="name" value={form.name} onChange={handleChange} placeholder="Ví dụ: Flash Sale 12.12" />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">Mô tả</Typography>
            <Input name="description" value={form.description} onChange={handleChange} placeholder="Mô tả ngắn về flash sale" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">Thời gian bắt đầu *</Typography>
            <Input type="datetime-local" name="start_time" value={form.start_time} onChange={handleChange} />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">Thời gian kết thúc *</Typography>
            <Input type="datetime-local" name="end_time" value={form.end_time} onChange={handleChange} />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
          <div>
            <Typography variant="small" color="blue-gray" className="font-medium">Flash sale nổi bật</Typography>
            <Typography variant="small" color="gray" className="mt-1">Hiển thị ưu tiên trên trang chủ và banner</Typography>
          </div>
          <Switch 
            checked={form.is_featured} 
            onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))} 
            color="green"
          />
        </div>

        <div>
          <Typography variant="small" color="blue-gray" className="mb-2 font-medium">URL hình ảnh banner</Typography>
          <Input 
            name="banner_url" 
            value={form.banner_url} 
            onChange={handleChange} 
            placeholder="https://example.com/banner.jpg"
          />
          <Typography variant="small" color="gray" className="mt-1">
            Kích thước khuyến nghị: 1200x400px
          </Typography>
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="text" color="red" onClick={onClose} className="mr-1">Hủy</Button>
        <Button variant="gradient" color="green" onClick={handleSave}>{initialData ? "Cập nhật" : "Tạo"}</Button>
      </DialogFooter>
    </Dialog>
  );
}

export default FlashSaleUpsertDialog;
