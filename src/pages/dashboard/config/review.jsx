import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Button,
    Chip,
} from "@material-tailwind/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/utils/confirm";
import { Pagination } from "@/utils/pagination";
import { ReviewUpsertDialog } from "./reviewUpsertDialog";
import { useLoading } from "@/context/loadingContext";
import { createTopReview, deleteTopReview, getListTopReview, updateTopReview } from "@/services/topReviewService";
import { uploadFile } from "@/services/uploadService";

export function Reviews() {
    const { withLoading } = useLoading();
    const [topReviews, setTopReviews] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedTopReview, setSelectedTopReview] = useState(null);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchTopReviews = async () => {
            try {
                const response = await getListTopReview();
                setTopReviews(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.log(error);
                toast.error("Lấy danh sách top review thất bại");
            }
        };
        withLoading(fetchTopReviews);
    }, []);

    const totalPages = Math.ceil(topReviews.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentTopReviews = topReviews.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedTopReview(null);
        setOpenUpsert(true);
    };

    const handleEdit = (topReview) => {
        setSelectedTopReview(topReview);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
            try {
                let imageUrl = data.image;
                if (data.image && data.image instanceof File) {
                    const uploadRes = await uploadFile(data.image, "config/top-review");
                    console.log("Upload response:", uploadRes);
                    imageUrl = uploadRes.url;
                }

                const payload = { ...data, image: imageUrl };

                let res;
                if (selectedTopReview) {
                    res = await updateTopReview(selectedTopReview.id, payload);
                    setTopReviews((prev) =>
                        prev.map((r) => (r.id === selectedTopReview.id ? res.data : r))
                    );
                    toast.success("Cập nhật top review thành công");
                } else {
                    res = await createTopReview(payload);
                    setTopReviews((prev) => [...prev, res.data]);
                    toast.success("Tạo top review thành công");
                }
                
                setSelectedTopReview(null);
                setOpenUpsert(false);
            } catch (error) {
                console.log(error);
                toast.error("Có lỗi xảy ra khi xử lý top review");
            }
        });
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa top review này?");
        await withLoading(async () => {
            if (ok) {
                try {
                    await deleteTopReview(id);
                    setTopReviews((prev) => prev.filter((review) => review.id !== id));
                    toast.success("Xóa top review thành công");
                } catch (error) {
                    console.log(error);
                    toast.error("Xóa top review thất bại");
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
                            Quản lý Top Review
                        </Typography>
                        <Button color="white" onClick={handleCreate} size="sm">Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Hình ảnh", "Tên", "Mô tả", "Handle", "Trạng thái", "Hành động"].map((el) => (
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
                                {currentTopReviews.map(({ id, image, name, description, handle, status }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentTopReviews.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={id}>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {key + 1 + (currentPage - 1) * itemsPerPage}
                                                </Typography>
                                            </td>
                                            <td className={className + " flex justify-center"}>
                                                <img
                                                    src={image}
                                                    alt="review"
                                                    className="h-12 w-20 object-cover rounded cursor-pointer"
                                                />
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
                                                    className="font-semibold max-w-xs truncate"
                                                >
                                                    {description}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {handle}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Chip
                                                    size="sm"
                                                    variant="ghost"
                                                    value={status}
                                                    color={status === "active" ? "green" : "red"}
                                                />
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ id, image, name, description, handle, status })}
                                                >
                                                    Chỉnh sửa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDelete(id)}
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
            <ReviewUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedTopReview}
            />
        </>
    );
}


