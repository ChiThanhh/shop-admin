import { useEffect, useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Input,
  Button,
  Typography,
  Checkbox,
} from "@material-tailwind/react";
import { getListProductvariant } from "@/services/productVariantService";
import { addProducts as addFlashProducts } from "@/services/flashSaleService";
import { toast } from "sonner";

export function FlashSaleProductDialog({ open, onClose, flashSaleId, onAdded }) {
  const [variants, setVariants] = useState([]);
  const [selected, setSelected] = useState({});

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getListProductvariant();
        setVariants(res?.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    if (open) fetch();
  }, [open]);

  const toggleSelect = (variant) => {
    setSelected((prev) => {
      if (prev[variant.variant_id]) {
        const copy = { ...prev };
        delete copy[variant.variant_id];
        return copy;
      }
      return {
        ...prev,
        [variant.variant_id]: {
          variant_id: variant.variant_id,
          flash_price: variant.price || 0,
          original_price: variant.price || 0,
          quantity_limit: 0,
          max_per_customer: 1,
        },
      };
    });
  };

  const handleFieldChange = (id, field, value) => {
    setSelected((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  const handleSubmit = async () => {
    const products = Object.values(selected);
    if (products.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 sản phẩm");
      return;
    }

    try {
      await addFlashProducts(flashSaleId, { products });
      toast.success("Thêm sản phẩm vào flash sale thành công");
      onAdded && onAdded();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Thêm sản phẩm thất bại");
    }
  };

  return (
    <Dialog open={open} handler={onClose} size="lg">
      <DialogHeader>Chọn sản phẩm cho Flash Sale</DialogHeader>
      <DialogBody divider className="flex flex-col gap-4">
        <div className="max-h-80 overflow-y-auto">
          {variants.map((v) => (
            <div key={v.variant_id} className={`flex items-center gap-4 border-b py-3 ${selected[v.variant_id] ? 'bg-blue-50' : ''}`}>
              <Checkbox
                checked={!!selected[v.variant_id]}
                onChange={() => toggleSelect(v)}
              />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900">{v.product_name}</div>
                <div className="text-sm text-gray-600">
                  SKU: <span className="font-mono">{v.sku}</span>
                </div>
                <div className="text-sm font-medium text-green-600">
                  Giá gốc: {Number(v.price || 0).toLocaleString('vi-VN')} ₫
                </div>
              </div>

              {selected[v.variant_id] && (
                <div className="flex flex-col gap-2 min-w-0">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Input
                        type="number"
                        value={selected[v.variant_id].flash_price}
                        onChange={(e) => handleFieldChange(v.variant_id, "flash_price", Number(e.target.value))}
                        label="Giá flash (₫)"
                        size="sm"
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        value={selected[v.variant_id].quantity_limit}
                        onChange={(e) => handleFieldChange(v.variant_id, "quantity_limit", Number(e.target.value))}
                        label="Số lượng"
                        size="sm"
                        min="0"
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        value={selected[v.variant_id].max_per_customer}
                        onChange={(e) => handleFieldChange(v.variant_id, "max_per_customer", Number(e.target.value))}
                        label="Max/KH"
                        size="sm"
                        min="1"
                      />
                    </div>
                  </div>
                  {selected[v.variant_id].flash_price && (
                    <div className="text-xs text-gray-500">
                      Giá flash: <span className="font-semibold text-red-600">{Number(selected[v.variant_id].flash_price).toLocaleString('vi-VN')} ₫</span>
                      {selected[v.variant_id].flash_price < v.price && (
                        <span className="ml-2 text-green-600">
                          (Giảm {(((v.price - selected[v.variant_id].flash_price) / v.price) * 100).toFixed(1)}%)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="text" color="red" onClick={onClose} className="mr-1">Hủy</Button>
        <Button variant="gradient" color="green" onClick={handleSubmit}>Thêm</Button>
      </DialogFooter>
    </Dialog>
  );
}

export default FlashSaleProductDialog;
