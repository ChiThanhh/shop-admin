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
import { WarehouseUpsertDialog } from "./warehouseUpsertDialog";
import { createWarehouse, deleteWarehouse, getListWarehouse, updateWarehouse } from "@/services/warehouseService";
import { useLoading } from "@/context/loadingContext";

export function Warehouses() {
    const { withLoading } = useLoading();
    const [warehouses, setWarehouses] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedWarehouse, setSelectedWarehouse] = useState(null);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchWarehouses = async () => {
            try {
                const response = await getListWarehouse();
                setWarehouses(response.data);

            } catch (error) {
                console.log(error);
            }
        };
        withLoading(fetchWarehouses);
    }, []);

    const totalPages = Math.ceil(warehouses.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentWarehouses = warehouses.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedWarehouse(null);
        setOpenUpsert(true);
    };

    const handleEdit = (warehouse) => {
        setSelectedWarehouse(warehouse);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
        if (selectedWarehouse) {
            try {
                const res = await updateWarehouse(selectedWarehouse.warehouse_id, data);
                setWarehouses((prev) =>
                    prev.map((warehouse) => (warehouse.warehouse_id === selectedWarehouse.warehouse_id ? res.data : warehouse))
                );
                toast.success("Cập nhật kho hàng thành công");
                const resetData = { name: "", code: "", address: "" };
                setSelectedWarehouse(resetData);
                setOpenUpsert(false);
            } catch (error) {
                console.log(error);
                toast.error("Cập nhật kho hàng thất bại");
            }
        } else {
            try {
                const res = await createWarehouse(data);
                setWarehouses((prev) => [...prev, res.data]);
                toast.success("Tạo kho hàng thành công");
                const resetData = { name: "", code: "", address: "" };
                setSelectedWarehouse(resetData);
                setOpenUpsert(false);
            } catch (error) {
                console.log(error);
                toast.error("Tạo kho hàng thất bại");
            }
        }
        })
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa kho hàng này?");
        await withLoading(async () => {
        if (ok) {
            try {
                const res = await deleteWarehouse(id);
                setWarehouses((prev) => prev.filter((warehouse) => warehouse.warehouse_id !== id));
                toast.success("Xóa kho hàng thành công");
            } catch (error) {
                console.log(error);
                toast.error("Xóa kho hàng thất bại");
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
                            Quản lý kho hàng
                        </Typography>
                        <Button color="white" onClick={handleCreate}>Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT","Mã kho", "Tên kho", "Địa chỉ", "Hành động"].map((el) => (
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
                                {currentWarehouses.map(({ warehouse_id, code, name, address }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentWarehouses.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={warehouse_id}>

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
                                                    {code}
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
                                                    {address}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({warehouse_id,code, name, address })}
                                                >
                                                    Chỉnh sửa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDelete(warehouse_id)}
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
            <WarehouseUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedWarehouse}
            />
        </>
    );
}

export default Warehouses;
