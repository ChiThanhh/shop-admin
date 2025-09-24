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
  MenuItem,
  Select,
  Option,
} from "@material-tailwind/react";

const slugify = (text) => {
  return text
    .toLowerCase()
    .normalize("NFD") // loại bỏ dấu tiếng Việt
    .replace(/[\u0300-\u036f]/g, "") 
    .replace(/[^a-z0-9\s-]/g, "") // bỏ ký tự đặc biệt
    .trim()
    .replace(/\s+/g, "-"); // thay khoảng trắng bằng dấu gạch ngang
};

export function ProductUpsertDialog({ open, onClose, onSubmit, initialData, brands, categories }) {
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    brand_id: "",
    category_id: "",
    description: {
      description_1: "",
      description_2: "",
      form: "",
      position: "Việt Nam",
    },
    gender: "",
    material: "",
    fit: "",
    care_instructions: "",
    img_urls: [],
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: "",
        slug: "",
        brand_id: "",
        category_id: "",
        description: {
          description_1: "",
          description_2: "",
          form: "",
          position: "Việt Nam",
        },
        gender: "",
        material: "",
        fit: "",
        care_instructions: "",
        img_urls: [],
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleDescriptionChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      description: {
        ...prev.description,
        [name]: value,
      },
    }));
  };

  const handleSubmit = () => {
    onSubmit(formData);
    onClose();
  };
  useEffect(() => {
    if (formData.name) {
      setFormData((prev) => ({
        ...prev,
        slug: slugify(prev.name),
      }));
    }
  }, [formData.name]);

  return (
    <Dialog open={open} handler={onClose} >
      <div className="max-h-[90vh] overflow-y-auto p-4">
        <DialogHeader className="text-lg">
          {initialData ? "Chỉnh sửa sản phẩm" : "Thêm mới sản phẩm"}
        </DialogHeader>
        <DialogBody divider className="flex flex-col gap-4">
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Tên sản phẩm
            </Typography>
            <Input
              name="name"
              label="Nhập tên sản phẩm"
              value={formData.name}
              onChange={handleChange}

            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Đường dẫn
            </Typography>
            <Input
              name="slug"
              label="Nhập đường dẫn"
              value={formData.slug}
              onChange={handleChange}

            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Thương hiệu
            </Typography>
            <Select
              name="brand_id"
              label="Nhập thương hiệu"
              value={formData.brand_id}
              onChange={(val) => setFormData((prev) => ({ ...prev, brand_id: val }))}
            >
              {brands.map((brand) => (
                <Option key={brand.brand_id} value={brand.brand_id}>
                  {brand.name}
                </Option>
              ))}
            </Select>

          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Danh mục
            </Typography>
            <Select
              name="category_id"
              label="Nhập danh mục"
              value={formData.category_id}
              onChange={(val) => setFormData((prev) => ({ ...prev, category_id: val }))}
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
              Giới tính
            </Typography>
            <Input
              name="gender"
              label="Nhập giới tính"
              value={formData.gender}
              onChange={handleChange}

            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Chất liệu
            </Typography>
            <Input
              name="material"
              label="Nhập chất liệu"
              value={formData.material}
              onChange={handleChange}

            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Kiểu dáng
            </Typography>
            <Input
              name="fit"
              label="Nhập kiểu dáng"
              value={formData.fit}
              onChange={handleChange}

            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Mô tả 1
            </Typography>
            <Textarea
              name="description_1"
              label="Nhập mô tả 1"
              value={formData.description.description_1}
              onChange={handleDescriptionChange}
            />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Mô tả 2
            </Typography>
            <Textarea
              name="description_2"
              label="Nhập mô tả 2"
              value={formData.description.description_2}
              onChange={handleDescriptionChange}
            />
          </div>

          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Vị trí
            </Typography>
            <Input
              name="position"
              label="Nhập vị trí"
              value={formData.description.position}
              onChange={handleDescriptionChange}
            />
          </div>

          <div>
            <Typography variant="small" color="blue-gray" className="mb-2 font-medium">
              Hướng dẫn bảo quản
            </Typography>
            <Textarea
              name="care_instructions"
              label="Nhập hướng dẫn bảo quản"
              value={formData.care_instructions}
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
  multiple
  className="w-full cursor-pointer"
  onChange={(e) => {
    const files = Array.from(e.target.files || []);
    if (files.length) {
      setFormData((prev) => ({
        ...prev,
        img_urls: [...prev.img_urls, ...files],
      }));
    }
  }}
/>

            </Button>
           {Array.isArray(formData.img_urls) && formData.img_urls.length > 0 && (
  <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
    {formData.img_urls.map((img, idx) => {
      const src = typeof img === "string" ? img : URL.createObjectURL(img);
      return (
        <div
          key={idx}
          className="relative border rounded-md overflow-hidden group"
        >
          <img
            src={src}
            alt={`Preview ${idx + 1}`}
            className="w-full h-28 object-cover"
          />
          <button
            type="button"
            onClick={() =>
              setFormData((prev) => ({
                ...prev,
                img_urls: prev.img_urls.filter((_, i) => i !== idx),
              }))
            }
            className="absolute top-1 right-1  text-white rounded-full p-1 text-xs opacity-0 group-hover:opacity-100 transition"
          >
            ✕
          </button>
        </div>
      );
    })}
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
      </div>
    </Dialog>
  );
}
