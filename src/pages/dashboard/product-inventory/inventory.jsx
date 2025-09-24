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
import { InventoryUpsertDialog } from "./inventoryUpsertDialog";
import { getListInventory, updateInventory } from "@/services/inventoryService";
import { useLoading } from "@/context/loadingContext";

export function Inventory() {
    const { withLoading } = useLoading();
    const [inventory, setInventory] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedInventory, setSelectedInventory] = useState(null);
    const confirm = useConfirm();
    const fetchInventory = async () => {
        try {
            const response = await getListInventory();
            setInventory(response.data);
        } catch (error) {
            console.log(error);
        }
    }; 
    useEffect(() => {
        withLoading(fetchInventory);
    }, []);

    const totalPages = Math.ceil(inventory.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentInventory = inventory.slice(startIndex, startIndex + itemsPerPage);



    const handleEdit = (color) => {
        setSelectedInventory(color);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
        if (selectedInventory) {
            try {
                const ok = await confirm("Bạn có chắc muốn cập nhật kho hàng này?");
                if (ok) {
                    await updateInventory(selectedInventory.variant_id, selectedInventory.warehouse_id, data);
                    await fetchInventory();
                    toast.success("Cập nhật kho hàng thành công");
                    const resetData = { name: "", quantity: 0 };
                    setSelectedInventory(resetData);
                    setOpenUpsert(false);
                }
            } catch (error) {
                console.log(error);
                toast.error("Cập nhật kho hàng thất bại");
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
                            Quản lý tồn kho
                        </Typography>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Mã kho", "Sản phẩm", "Biến thể", "Số lượng có sẳn", "Số lượng đặt trước", "Hành động"].map((el) => (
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
                                {currentInventory.map(({ warehouse_id, variant_id, variant, warehouse, product, available_qty, reserved_qty }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentInventory.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={key}>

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
                                                    {warehouse?.name}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {product?.name}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {variant?.sku}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {available_qty}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {reserved_qty}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ warehouse_id, variant_id, available_qty, reserved_qty, product, variant, warehouse })}
                                                >
                                                    Nhập kho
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
            <InventoryUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedInventory}
            />
        </>
    );
}

export default Inventory;
