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
import { useLoading } from "@/context/loadingContext";
import FlashSaleProductDialog from "./flashSaleProductDialog";
import { Dialog, DialogHeader, DialogBody, DialogFooter, Select, Option } from "@material-tailwind/react";
import FlashSaleUpsertDialog from "./flashSaleUpsertDialog";

// Service
import { getAll as getAllFlashSales, getById, removeProduct } from "@/services/flashSaleService";

// Service
import {
    createDiscount,
    deleteDiscount,
    getListDiscounts,
    updateDiscount
} from "@/services/discountService";

// Dialog để thêm/sửa discount
import { DiscountUpsertDialog } from "./discountUpsertDialog";

export function Discounts() {
    const { withLoading } = useLoading();
    const [discounts, setDiscounts] = useState([]);
    // flash sale states
    const [flashSalesList, setFlashSalesList] = useState([]);
    const [selectedFlashSale, setSelectedFlashSale] = useState(null); // full detail including products
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedDiscount, setSelectedDiscount] = useState(null);
    const [openFlashDialog, setOpenFlashDialog] = useState(false);
    const [flashSales, setFlashSales] = useState([]);
    const [selectedFlashSaleId, setSelectedFlashSaleId] = useState(null);
    const [openFlashSaleUpsert, setOpenFlashSaleUpsert] = useState(false);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchDiscounts = async () => {
            try {
                const response = await getListDiscounts();
                setDiscounts(response.data);
            } catch (error) {
                console.log(error);
                toast.error("Không tải được danh sách giảm giá");
            }
        };
        withLoading(fetchDiscounts);
        // load flash sales list for display
        const fetchFlashSales = async () => {
            try {
                const res = await getAllFlashSales({});
                // backend may return data or { data: [...] }
                setFlashSalesList(res?.data?.data || res?.data || []);
                
            } catch (err) {
                console.error(err);
            }
        };
        fetchFlashSales();
    }, []);

    const totalPages = Math.ceil(discounts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentDiscounts = discounts.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedDiscount(null);
        setOpenUpsert(true);
    };

    const handleOpenFlashDialog = async () => {
        // load flash sales to select
        try {
            const res = await getAllFlashSales({ status: "active" });
            setFlashSales(res?.data?.data || res?.data || []);
            setOpenFlashDialog(true);
        } catch (err) {
            console.error(err);
            toast.error("Không tải được danh sách flash sale");
        }
    };

    const handleOpenFlashSaleCreate = () => {
        setOpenFlashSaleUpsert(true);
    };

    const refreshFlashSales = async () => {
        try {
            const res = await getAllFlashSales({ status: "active" });
            setFlashSales(res?.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleEdit = (discount) => {
        setSelectedDiscount(discount);
        setOpenUpsert(true);
    };

    const loadFlashSaleDetail = async (id) => {
        try {
            const res = await getById(id);
            setSelectedFlashSale(res?.data?.data || res?.data || res?.data?.flash_sale || res?.data);
        } catch (err) {
            console.error(err);
            toast.error("Không tải được chi tiết flash sale");
        }
    };

    const handleSelectFlashSale = (id) => {
        setSelectedFlashSale(null);
        loadFlashSaleDetail(id);
    };

    const handleRemoveProductFromFlash = async (variant_id) => {
        if (!selectedFlashSale) return;
        const ok = await confirm("Bạn có chắc chắn muốn xóa sản phẩm khỏi flash sale này?");
        if (!ok) return;
        try {
            await removeProduct(selectedFlashSale.flash_sale_id, variant_id);
            toast.success("Xóa sản phẩm khỏi flash sale thành công");
            // reload detail
            await loadFlashSaleDetail(selectedFlashSale.flash_sale_id);
        } catch (err) {
            console.error(err);
            toast.error("Xóa thất bại");
        }
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
            if (selectedDiscount) {
                // Update
                try {
                    const res = await updateDiscount(selectedDiscount.discount_id, data);
                    setDiscounts((prev) =>
                        prev.map((d) =>
                            d.discount_id === selectedDiscount.discount_id ? res.data : d
                        )
                    );
                    toast.success("Cập nhật giảm giá thành công");
                    setSelectedDiscount(null);
                    setOpenUpsert(false);
                } catch (error) {
                    console.log(error);
                    toast.error("Cập nhật giảm giá thất bại");
                }
            } else {
                // Create
                try {
                    const res = await createDiscount(data);
                    setDiscounts((prev) => [...prev, res.data]);
                    toast.success("Tạo giảm giá thành công");
                    setSelectedDiscount(null);
                    setOpenUpsert(false);
                } catch (error) {
                    console.log(error);
                    toast.error("Tạo giảm giá thất bại");
                }
            }
        });
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa giảm giá này?");
        if (!ok) return;

        await withLoading(async () => {
            try {
                await deleteDiscount(id);
                setDiscounts((prev) => prev.filter((d) => d.discount_id !== id));
                toast.success("Xóa giảm giá thành công");
            } catch (error) {
                console.log(error);
                toast.error("Xóa giảm giá thất bại");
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
                            Quản lý giảm giá
                        </Typography>
                        <div className="flex gap-2">
                            <Button color="white" onClick={handleCreate}>
                                Thêm mới
                            </Button>
                            <Button color="white" onClick={handleOpenFlashDialog}>
                                Thêm SP vào Flash Sale
                            </Button>
                            <Button color="white" onClick={handleOpenFlashSaleCreate}>
                                Tạo Flash Sale
                            </Button>
                        </div>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Tên chương trình", "Loại", "Giá trị", "Ngày bắt đầu", "Ngày kết thúc", "Hành động"].map((el) => (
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
                                {currentDiscounts.map(({ discount_id, name, discount_type, discount_value, start_date, end_date }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentDiscounts.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={discount_id}>
                                            <td className={className}>
                                                {key + 1 + (currentPage - 1) * itemsPerPage}
                                            </td>
                                            <td className={className}>
                                                <div className="font-medium text-gray-900">{name}</div>
                                            </td>
                                            <td className={className}>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    discount_type === "percent" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"
                                                }`}>
                                                    {discount_type === "percent" ? "Phần trăm" : "Số tiền"}
                                                </span>
                                            </td>
                                            <td className={className}>
                                                <span className="font-semibold text-gray-900">
                                                    {discount_type === "percent" 
                                                        ? `${discount_value}%` 
                                                        : `${Number(discount_value).toLocaleString('vi-VN')} ₫`
                                                    }
                                                </span>
                                            </td>
                            <td className={className}>
                                <div className="text-sm">
                                    <div className="font-medium text-gray-900">
                                        {new Date(start_date).toLocaleDateString("vi-VN")}
                                    </div>
                                    <div className="text-gray-500">
                                        {new Date(start_date).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                                    </div>
                                </div>
                            </td>

                            <td className={className}>
                                <div className="text-sm">
                                    <div className="font-medium text-gray-900">
                                        {new Date(end_date).toLocaleDateString("vi-VN")}
                                    </div>
                                    <div className="text-gray-500">
                                        {new Date(end_date).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                                    </div>
                                </div>
                            </td>                                            <td className={className}>
                                                <div className="flex justify-center gap-2">
                                                    <Button
                                                        variant="outlined"
                                                        size="sm"
                                                        color="blue"
                                                        className="px-3 py-1"
                                                        onClick={() =>
                                                            handleEdit({ discount_id, name, discount_type, discount_value, start_date, end_date })
                                                        }
                                                    >
                                                        Sửa
                                                    </Button>
                                                    <Button
                                                        variant="outlined"
                                                        size="sm"
                                                        color="red"
                                                        className="px-3 py-1"
                                                        onClick={() => handleDelete(discount_id)}
                                                    >
                                                        Xóa
                                                    </Button>
                                                </div>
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

            {/* Flash Sales list */}
            <div className="mt-8">
                <Card>
                    <CardHeader variant="gradient" color="blue" className="mb-4 p-4 flex justify-between">
                        <Typography variant="h6" color="white">Danh sách Flash Sale</Typography>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Tên", "Bắt đầu", "Kết thúc", "Trạng thái", "Hành động"].map((el) => (
                                        <th key={el} className="border-b border-blue-gray-50 py-3 px-5 text-center">
                                            <Typography variant="small" className="text-[11px] font-bold uppercase text-blue-gray-400">{el}</Typography>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {flashSalesList.map((f, idx) => {
                                    const className = `text-center py-3 px-5 ${idx === flashSalesList.length - 1 ? "" : "border-b border-blue-gray-50"}`;
                                    return (
                                        <tr key={f.flash_sale_id}>
                                            <td className={className}>{idx + 1}</td>
                                            <td className={className}>
                                                <div className="font-medium text-gray-900">{f.name}</div>
                                            </td>
                                            <td className={className}>
                                                <div className="text-sm">
                                                    <div className="font-medium text-gray-900">
                                                        {new Date(f.start_time).toLocaleDateString("vi-VN")}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        {new Date(f.start_time).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={className}>
                                                <div className="text-sm">
                                                    <div className="font-medium text-gray-900">
                                                        {new Date(f.end_time).toLocaleDateString("vi-VN")}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        {new Date(f.end_time).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={className}>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                    f.status === "active" ? "bg-green-100 text-green-800" :
                                                    f.status === "upcoming" ? "bg-yellow-100 text-yellow-800" :
                                                    f.status === "ended" ? "bg-red-100 text-red-800" :
                                                    "bg-gray-100 text-gray-800"
                                                }`}>
                                                    {f.status === "active" ? "Đang hoạt động" :
                                                     f.status === "upcoming" ? "Sắp diễn ra" :
                                                     f.status === "ended" ? "Đã kết thúc" :
                                                     f.status || "Không xác định"}
                                                </span>
                                            </td>
                                            <td className={className}>
                                                <div className="flex justify-center">
                                                    <Button variant="outlined" size="sm" color="blue" className="px-3 py-1" onClick={() => handleSelectFlashSale(f.flash_sale_id)}>Xem chi tiết</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </CardBody>
                </Card>
            </div>

            {/* Selected flash sale products */}
            {selectedFlashSale && (
                <div className="mt-8">
                    <Card>
                        <CardHeader variant="gradient" color="green" className="mb-4 p-4 flex justify-between">
                            <Typography variant="h6" color="white">Sản phẩm trong Flash Sale: {selectedFlashSale.name}</Typography>
                        </CardHeader>
                        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                            <table className="w-full min-w-[640px] table-auto">
                                <thead>
                                    <tr>
                                        {["STT", "Sản phẩm", "SKU", "Giá gốc", "Giá Flash", "Số lượng", "Max/người", "Hành động"].map((el) => (
                                            <th key={el} className="border-b border-blue-gray-50 py-3 px-5 text-center">
                                                <Typography variant="small" className="text-[11px] font-bold uppercase text-blue-gray-400">{el}</Typography>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {(selectedFlashSale.products || []).map((p, idx) => {
                                        const className = `text-center py-3 px-5 ${idx === selectedFlashSale.products.length - 1 ? "" : "border-b border-blue-gray-50"}`;
                                        return (
                                            <tr key={p.variant_id}>
                                                <td className={className}>{idx + 1}</td>
                                                <td className={className}>
                                                    <div className="font-medium text-gray-900">{p.product_name || p.name}</div>
                                                </td>
                                                <td className={className}>
                                                    <span className="px-2 py-1 bg-gray-100 rounded text-xs font-mono">{p.sku}</span>
                                                </td>
                                                <td className={className}>
                                                    <span className="text-gray-600">
                                                        {Number(p.original_price || 0).toLocaleString('vi-VN')} ₫
                                                    </span>
                                                </td>
                                                <td className={className}>
                                                    <span className="font-semibold text-red-600">
                                                        {Number(p.flash_price || 0).toLocaleString('vi-VN')} ₫
                                                    </span>
                                                </td>
                                                <td className={className}>
                                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                                        {p.quantity_limit || 0}
                                                    </span>
                                                </td>
                                                <td className={className}>
                                                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                                        {p.max_per_customer || 0}
                                                    </span>
                                                </td>
                                                <td className={className}>
                                                    <div className="flex justify-center">
                                                        <Button variant="outlined" size="sm" color="red" className="px-3 py-1" onClick={() => handleRemoveProductFromFlash(p.variant_id)}>Xóa</Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </CardBody>
                    </Card>
                </div>
            )}

            {/* Dialog để chọn flash sale trước khi thêm sản phẩm */}
            <Dialog open={openFlashDialog} handler={() => setOpenFlashDialog(false)} size="sm">
                <DialogHeader>Chọn Flash Sale</DialogHeader>
                <DialogBody>
                    <Select
                        value={selectedFlashSaleId}
                        onChange={(val) => setSelectedFlashSaleId(val)}
                    >
                        {flashSales.map((f) => (
                            <Option key={f.flash_sale_id} value={f.flash_sale_id}>
                                {f.name}
                            </Option>
                        ))}
                    </Select>
                </DialogBody>
                <DialogFooter>
                    <Button variant="text" color="red" onClick={() => setOpenFlashDialog(false)} className="mr-1">Hủy</Button>
                    <Button variant="gradient" color="green" onClick={() => {
                        setOpenFlashDialog(false);
                        // open product selection dialog
                        if (selectedFlashSaleId) setTimeout(() => setOpenFlashDialog(false), 0);
                    }}>
                        Chọn
                    </Button>
                </DialogFooter>
            </Dialog>

            <FlashSaleProductDialog
                open={!!selectedFlashSaleId}
                onClose={() => setSelectedFlashSaleId(null)}
                flashSaleId={selectedFlashSaleId}
                onAdded={() => {
                    // refresh or notify
                }}
            />

            <FlashSaleUpsertDialog
                open={openFlashSaleUpsert}
                onClose={() => setOpenFlashSaleUpsert(false)}
                onSaved={() => {
                    setOpenFlashSaleUpsert(false);
                    refreshFlashSales();
                }}
            />

            <DiscountUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedDiscount}
            />
        </>
    );
}

export default Discounts;
