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
import { Pagination } from "@/utils/pagination";
import { SliderUpsertDialog } from "./sliderUpsertDialog";
import { useLoading } from "@/context/loadingContext";
import { createSlider, deleteSlider, getListSlider, updateSlider } from "@/services/sliderService";
import { uploadFile } from "@/services/uploadService";

export function Sliders() {
    const { withLoading } = useLoading();
    const [sliders, setSliders] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedSlider, setSelectedSlider] = useState(null);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchSliders = async () => {
            try {
                const response = await getListSlider();
                setSliders(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.log(error);
            }
        };
        withLoading(fetchSliders);
    }, []);

    const totalPages = Math.ceil(sliders.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentSliders = sliders.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedSlider(null);
        setOpenUpsert(true);
    };

    const handleEdit = (slider) => {
        setSelectedSlider(slider);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
            try {
                let imageUrl = data.img_url;
                if (data.img_url && data.img_url instanceof File) {
                    const uploadRes = await uploadFile(data.img_url, "config/slider");
                    console.log("Upload response:", uploadRes);
                    imageUrl = uploadRes.url;
                }

                const payload = { ...data, img_url: imageUrl };


                let res;
                if (selectedSlider) {
                    res = await updateSlider(selectedSlider.slider_id, payload);
                    setSliders((prev) =>
                        prev.map((s) => (s.slider_id === selectedSlider.slider_id ? res.data : s))
                    );
                    toast.success("Cập nhật slider thành công");
                    const resetData = {
                        title: "",
                        description: "",
                        sort_order: 0,
                        img_url: null,
                    };
                    setSelectedSlider(resetData);
                    setOpenUpsert(false);
                } else {
                    res = await createSlider(payload);
                    setSliders((prev) => [...prev, res.data]);
                    toast.success("Tạo slider thành công");
                    const resetData = {
                        title: "",
                        description: "",
                        sort_order: 0,
                        img_url: null,
                    };
                    setFormData(resetData);
                    setSelectedSlider(null);
                    setOpenUpsert(false);
                }


            } catch (error) {
                console.log(error);
            }
        });
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa slider này?");
        await withLoading(async () => {
            if (ok) {
                try {
                    const res = await deleteSlider(id);
                    setSliders((prev) => prev.filter((slider) => slider.slider_id !== id));
                    toast.success("Xóa slider thành công");
                } catch (error) {
                    console.log(error);
                    toast.error("Xóa slider thất bại");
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
                            Quản lý slider
                        </Typography>
                        <Button color="white" onClick={handleCreate} size="sm">Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Hình ảnh", "Tiêu đề", "Mô tả", "Sắp xếp", "Hành động"].map((el) => (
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
                                {currentSliders.map(({ slider_id, img_url, title, description, sort_order }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentSliders.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={slider_id}>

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
                                                    src={img_url}
                                                    alt="slider"
                                                    className="h-12 w-20 object-cover rounded cursor-pointer"
                                                />
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {title}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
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
                                                    {sort_order}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ slider_id, img_url, title, description, sort_order })}
                                                >
                                                    Chỉnh sửa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDelete(slider_id)}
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
            <SliderUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedSlider}
            />
        </>
    );
}


