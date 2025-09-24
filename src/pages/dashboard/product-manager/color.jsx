import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Button,
} from "@material-tailwind/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/utils/confirm";
import { createCategory, deleteCategory, getListCategory, updateCategory } from "@/services/categoryService";
import { BrandUpsertDialog } from "./brandUpsertDialog";
import { createBrand, deleteBrand, getListBrand, updateBrand } from "@/services/brandService";
import { ColorUpsertDialog } from "./colorUpsertDialog";
import { createColor, deleteColor, getListColor, updateColor } from "@/services/colorService";
import { Pagination } from "@/utils/pagination";
import { useLoading } from "@/context/loadingContext";

export function Colors() {
    const { withLoading } = useLoading();
    const [colors, setColors] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedColor, setSelectedColor] = useState(null);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchColors = async () => {
            try {
                const response = await getListColor();
                setColors(response.data);

            } catch (error) {
                console.log(error);
            }
        };
        withLoading(fetchColors);
    }, []);

    const totalPages = Math.ceil(colors.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentColors = colors.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedColor(null);
        setOpenUpsert(true);
    };

    const handleEdit = (color) => {
        setSelectedColor(color);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
        if (selectedColor) {
            try {
                const res = await updateColor(selectedColor.color_id, data);
                setColors((prev) =>
                    prev.map((color) => (color.color_id === selectedColor.color_id ? res.data : color))
                );
                toast.success("Cập nhật màu sắc thành công");
                const resetData = { name: "", hex_code: "" };
                setSelectedColor(resetData);
                setOpenUpsert(false);
            } catch (error) {
                console.log(error);
                toast.error("Cập nhật màu sắc thất bại");
            }
        } else {
            try {
                const res = await createColor(data);
                setColors((prev) => [...prev, res.data]);
                toast.success("Tạo màu sắc thành công");
                const resetData = { name: "", hex_code: "" };
                setSelectedColor(resetData);
                setOpenUpsert(false);
            } catch (error) {
                console.log(error);
                toast.error("Tạo màu sắc thất bại");
            }
        }
        });
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa màu sắc này?");
        await withLoading(async () => {
        if (ok) {
            try {
                await withLoading(async () => {
                    const res = await deleteColor(id);
                    setColors((prev) => prev.filter((color) => color.color_id !== id));
                    toast.success("Xóa màu sắc thành công");
                });
            } catch (error) {
                console.log(error);
                toast.error("Xóa màu sắc thất bại");
            }
        }
        })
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
                            Quản lý màu sắc
                        </Typography>
                        <Button color="white" onClick={handleCreate}>Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Tên màu sắc", "Mã màu sắc", "Hành động"].map((el) => (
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
                                {currentColors.map(({ color_id, name, hex_code }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentColors.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={color_id}>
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
                                                    {hex_code}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ color_id, name, hex_code })}
                                                >
                                                    Chỉnh sửa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDelete(color_id)}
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
            <ColorUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedColor}
            />
        </>
    );
}

export default Colors;
