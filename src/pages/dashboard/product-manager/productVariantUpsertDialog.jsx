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
import Selects from "react-select";
export function ProductVariantUpsertDialog({ open, onClose, onSubmit, initialData, attributes, products, colors, sizes }) {

  const [formData, setFormData] = useState({
    sku: "",
    barcode: "",
    weight_gram: "",
    product_id: "",
    color_id: [],
    size_id: [],
    additional: [],
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        sku: "",
        barcode: "",
        weight_gram: "",
        product_id: "",
        color_id: [],
        size_id: [],
        additional: [],
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

const handleSubmit = () => {
  const { product_id, color_id, size_id, additional, sku, barcode, weight_gram, variant_id } = formData;

  const slugify = (str = "") =>
    str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "-")
      .toUpperCase();

  const colorMap = Object.fromEntries(colors.map(c => [c.color_id, c.name]));
  const sizeMap = Object.fromEntries(sizes.map(s => [s.size_id, s.name]));
  const attrValueMap = Object.fromEntries(attributes.map(v => [v.value_id, v.value]));

  const variants = [];

  const colorsToUse = color_id.length ? color_id : [null];
  const sizesToUse = size_id.length ? size_id : [null];
  const attrsToUse = additional?.length ? additional : [null];

  for (const c of colorsToUse) {
    for (const s of sizesToUse) {
      for (const a of attrsToUse) {
        let skuGenerated;

        if (variant_id) {
          // 👈 Nếu có variant_id nghĩa là update → giữ SKU gốc
          skuGenerated = sku;
        } else {
          // 👈 Nếu là thêm mới thì generate SKU
          const parts = [sku];
          if (c) parts.push(slugify(colorMap[c]));
          if (s) parts.push(slugify(sizeMap[s]));
          if (a) parts.push(slugify(attrValueMap[a]));
          skuGenerated = parts.join("-");
        }

        variants.push({
          variant_id,
          product_id,
          sku: skuGenerated,
          barcode,
          weight_gram,
          color_id: c,
          size_id: s,
          additional: a ? [a] : []
        });
      }
    }
  }

  onSubmit({ product_id, variants });
  onClose();
};





  return (
    <Dialog open={open} handler={onClose} >
      <div className="max-h-[90vh] overflow-y-auto p-4">
        <DialogHeader className="text-lg">
          {initialData ? "Chỉnh sửa biến thể sản phẩm" : "Thêm mới biến thể sản phẩm"}
        </DialogHeader>
        <DialogBody divider className="flex flex-col gap-4">
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Chọn sản phẩm
            </Typography>
            <Select
              name="product_id"
              label="Chọn sản phẩm"
              value={formData.product_id}
              onChange={(val) => setFormData((prev) => ({ ...prev, product_id: val }))}
            >
              {products.map((product) => (
                <Option key={product.product_id} value={product.product_id}>
                  {product.name}
                </Option>
              ))}
            </Select>

          </div>

          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              SKU
            </Typography>
            <Input
              name="sku"
              label="Nhập SKU"
              value={formData.sku}
              onChange={handleChange}
              uppercase
              className="uppercase"
            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Mã vạch
            </Typography>
            <Input
              name="barcode"
              label="Nhập mã vạch"
              value={formData.barcode}
              onChange={handleChange}

            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Trọng lượng (gram)
            </Typography>
            <Input
              name="weight_gram"
              label="Nhập trọng lượng (gram)"
              value={formData.weight_gram}
              onChange={handleChange}

            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Màu sắc
            </Typography>
            <Selects
              isMulti
              options={colors.map((color) => ({
                value: color.color_id,
                label: color.name,
              }))}
              value={colors
                .filter((color) => formData.color_id?.includes(color.color_id))
                .map((color) => ({ value: color.color_id, label: color.name }))}
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  color_id: selected.map((s) => s.value),
                }))
              }
            />

          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Size
            </Typography>
            <Selects
              isMulti
              options={sizes.map((size) => ({
                value: size.size_id,
                label: size.name,
              }))}
              value={sizes
                .filter((size) => formData.size_id?.includes(size.size_id))
                .map((size) => ({ value: size.size_id, label: size.name }))}
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  size_id: selected.map((s) => s.value),
                }))
              }
            />

          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Thuộc tính
            </Typography>
            <Selects
              isMulti
              options={attributes.map((attr) => ({
                value: attr.value_id,
                label: attr.value,
              }))}
              value={attributes
                .filter((attr) => formData.additional?.includes(attr.value_id))
                .map((attr) => ({ value: attr.value_id, label: attr.value }))}
              onChange={(selected) =>
                setFormData((prev) => ({
                  ...prev,
                  additional: selected.map((s) => s.value),
                }))
              }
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
      </div>
    </Dialog>
  );
}
