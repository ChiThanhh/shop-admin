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
import { createSize, deleteSize, getListSize, updateSize } from "@/services/sizeService";
import { SizeUpsertDialog } from "./sizeUpsertDialog";
import { Pagination } from "@/utils/pagination";
import { useLoading } from "@/context/loadingContext";

export function Sizes() {
    const { withLoading } = useLoading();
    const [sizes, setSizes] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedSize, setSelectedSize] = useState(null);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchSizes = async () => {
            try {
                const response = await getListSize();
                setSizes(response.data);

            } catch (error) {
                console.log(error);
            }
        };
        withLoading(fetchSizes);
    }, []);

    const totalPages = Math.ceil(sizes.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentSizes = sizes.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedSize(null);
        setOpenUpsert(true);
    };

    const handleEdit = (size) => {
        setSelectedSize(size);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
        if (selectedSize) {
            try {
                const res = await updateSize(selectedSize.size_id, data);
                setSizes((prev) =>
                    prev.map((size) => (size.size_id === selectedSize.size_id ? res.data : size))
                );
                toast.success("Cập nhật kích thước thành công");
            } catch (error) {
                console.log(error);
                toast.error("Cập nhật kích thước thất bại");
            }
        } else {
            try {
                const res = await createSize(data);
                setSizes((prev) => [...prev, res.data]);
                toast.success("Tạo kích thước thành công");
                const resetData = { code: "", sort_order: "" };
                setSelectedSize(resetData);
            } catch (error) {
                console.log(error);
                toast.error("Tạo kích thước thất bại");
            }
        }
        });
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa kích thước này?");
        await withLoading(async () => {
        if (ok) {
            try {
                const res = await deleteSize(id);
                setSizes((prev) => prev.filter((size) => size.size_id !== id));
                toast.success("Xóa kích thước thành công");
            } catch (error) {
                console.log(error);
                toast.error("Xóa kích thước thất bại");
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
                            Quản lý kích thước
                        </Typography>
                        <Button color="white" onClick={handleCreate}>Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Tên size", "Sắp xếp", "Hành động"].map((el) => (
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
                                {currentSizes.map(({ size_id, sort_order, name }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentSizes.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={size_id}>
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
                                                    {sort_order}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ size_id, sort_order, name })}
                                                >
                                                    Chỉnh sữa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDelete(size_id)}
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
            <SizeUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedSize}
            />
        </>
    );
}

export default Sizes;
