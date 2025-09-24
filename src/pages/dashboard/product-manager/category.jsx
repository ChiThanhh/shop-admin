import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useEffect, useState } from "react";
import { CategoryUpsertDialog } from "./categoryUpsertDialog";
import { toast } from "sonner";
import { useConfirm } from "@/utils/confirm";
import { createCategory, deleteCategory, getListCategory, updateCategory } from "@/services/categoryService";
import { sl } from "zod/v4/locales";
import { Pagination } from "@/utils/pagination";

export function Categories() {
  const [categories, setCategories] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [openUpsert, setOpenUpsert] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const confirm = useConfirm();

  const fetchCategories = async () => {
    try {
      const response = await getListCategory();
      setCategories(response.data);

    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {

    fetchCategories();
  }, []);

  const totalPages = Math.ceil(categories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentCategories = categories.slice(startIndex, startIndex + itemsPerPage);

  const handleCreate = () => {
    setSelectedCategory(null)
    setOpenUpsert(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setOpenUpsert(true);
  };

  const handleSubmit = async (data) => {
    if (selectedCategory) {
      try {
        const res = await updateCategory(selectedCategory.category_id, data);
        await fetchCategories();
        toast.success("Cập nhật danh mục thành công");
        const resetData = { name: "", parent_id: null, sort_order: 0, slug: "", level: "" };
        setSelectedCategory(resetData);
      } catch (error) {
        console.log(error);
        toast.error("Cập nhật danh mục thất bại");
      }
    } else {
      try {
        const res = await createCategory(data);
        await fetchCategories();
        setCategories((prev) => [...prev, res.data]);
        toast.success("Tạo danh mục thành công");
        const resetData = { name: "", parent_id: null, sort_order: 0, slug: "", level: "" };
        setSelectedCategory(resetData);

      } catch (error) {
        console.log(error);
        toast.error("Tạo danh mục thất bại");
      }
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirm("Bạn có chắc chắn muốn xóa danh mục này?");
    if (ok) {
      try {
        const res = await deleteCategory(id);
        setCategories((prev) => prev.filter((category) => category.category_id !== id));
        toast.success("Xóa danh mục thành công");
      } catch (error) {
        console.log(error);
        toast.error("Xóa danh mục thất bại");
      }
    }
  };
  return (
    <>
      <div className="mt-12 mb-8 flex flex-col gap-12">
        <Card>
          <CardHeader
            variant="gradient"
            color="gray"
            className="mb-8 p-6 flex justify-between"
          >
            <Typography variant="h6" color="white">
              Quản lý danh mục
            </Typography>
            <Button color="white" onClick={handleCreate}>Thêm mới</Button>
          </CardHeader>
          <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
            <table className="w-full min-w-[640px] table-auto">
              <thead>
                <tr>
                  {["STT", "Tên danh mục", "Danh mục cha", "Đường dẫn", "Thứ tự", "Cấp bậc", "Hành động"].map((el) => (
                    <th
                      key={el}
                      className="border-b border-blue-gray-50 py-3 px-5 text-center"
                    >
                      <Typography
                        variant="small"
                        className="text-[11px] font-bold uppercase text-blue-gray-400"
                      >
                        {el}
                      </Typography>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentCategories.map(({ category_id, parent_name, parent_id, slug, sort_order, level, name }, key) => {
                  const className = `text-center py-3 px-5 ${key === currentCategories.length - 1
                    ? ""
                    : "border-b border-blue-gray-50 "
                    }`;

                  return (
                    <tr key={category_id}>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {key + 1 + (currentPage - 1) * itemsPerPage}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {name}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {parent_name}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {slug}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {sort_order}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          color="blue-gray"
                          className="font-semibold"
                        >
                          {level}
                        </Typography>
                      </td>
                      <td className={className}>
                        <Button
                          variant="text"
                          color="blue"
                          className="mr-2"
                          onClick={() => handleEdit({ category_id, slug, name, sort_order, parent_id, level })}
                        >
                          Chỉnh sữa
                        </Button>
                        <Button
                          variant="text"
                          color="red"
                          onClick={() => handleDelete(category_id)}
                        >
                          Xóa
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </CardBody>
        </Card>
      </div>
      <CategoryUpsertDialog
        open={openUpsert}
        onClose={() => setOpenUpsert(false)}
        onSubmit={handleSubmit}
        initialData={selectedCategory}
        categories={categories}
      />
    </>
  );
}

export default Categories;
