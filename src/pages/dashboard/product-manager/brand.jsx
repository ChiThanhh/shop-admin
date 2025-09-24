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
import { Pagination } from "@/utils/pagination";
import { useLoading } from "@/context/loadingContext";

export function Brands() {
    const { withLoading } = useLoading();
    const [brands, setBrands] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchBrands = async () => {
            try {
                const response = await getListBrand();
                setBrands(response.data);

            } catch (error) {
                console.log(error);
            }
        };
        withLoading(fetchBrands);
    }, []);

    const totalPages = Math.ceil(brands.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentBrands = brands.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedBrand(null);
        setOpenUpsert(true);
    };

    const handleEdit = (brand) => {
        setSelectedBrand(brand);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
        if (selectedBrand) {
            try {
                const res = await updateBrand(selectedBrand.brand_id, data);
                setBrands((prev) =>
                    prev.map((brand) => (brand.brand_id === selectedBrand.brand_id ? res.data : brand))
                );
                toast.success("Cập nhật thương hiệu thành công");
                const resetData = { name: "", slug: "" }
                setSelectedBrand(resetData);
            } catch (error) {
                console.log(error);
                toast.error("Cập nhật thương hiệu thất bại");
            }
        } else {
            try {
                const res = await createBrand(data);
                setBrands((prev) => [...prev, res.data]);
                toast.success("Tạo thương hiệu thành công");
            } catch (error) {
                console.log(error);
                toast.error("Tạo thương hiệu thất bại");
            }
        }
        });
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa thương hiệu này?");
        await withLoading(async () => {
        if (ok) {
            try {
                const res = await deleteBrand(id);
                setBrands((prev) => prev.filter((brand) => brand.brand_id !== id));
                toast.success("Xóa thương hiệu thành công");
            } catch (error) {
                console.log(error);
                toast.error("Xóa thương hiệu thất bại");
            }
        }
        });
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
                            Quản lý thương hiệu
                        </Typography>
                        <Button color="white" onClick={handleCreate}>Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Tên thương hiệu", "Đường dẫn", "action"].map((el) => (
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
                                {currentBrands.map(({ brand_id, slug, name }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentBrands.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={brand_id}>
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
                                                    {slug}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ brand_id, slug, name })}
                                                >
                                                    Chỉnh sữa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDelete(brand_id)}
                                                >
                                                    Xóa
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                        />
                    </CardBody>
                </Card>
            </div>
            <BrandUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedBrand}
            />
        </>
    );
}

export default Brands;
