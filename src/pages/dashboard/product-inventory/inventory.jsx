import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Button,
    Checkbox,
    Input,
    Option,
    Select,
} from "@material-tailwind/react";
import { useEffect, useMemo, useState } from "react";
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
    const itemsPerPage = 50;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedInventory, setSelectedInventory] = useState([]);
    const confirm = useConfirm();
    //filter 
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedProduct, setSelectedProduct] = useState("");

    //danh sách sp unique
    const productOptions = useMemo(() => {
        const unique = new Set(inventory.map(item => item.product?.name));
        return Array.from(unique).filter(Boolean);
    }, [inventory]);

    const filteredInventory = useMemo(() => {
        return inventory.filter(item => {
            const matchesSearch = item.product?.name.toLowerCase().includes(searchTerm.toLowerCase()) || item.variant?.sku.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesProduct = selectedProduct ? item.product?.name === selectedProduct : true;
            return matchesSearch && matchesProduct;
        });
    }, [inventory, searchTerm, selectedProduct]);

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

    const totalPages = Math.ceil(filteredInventory.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentInventory = filteredInventory.slice(
        startIndex,
        startIndex + itemsPerPage
    );



    const handleSubmit = async (dataList) => {
        await withLoading(async () => {
            try {
                const ok = await confirm(`Bạn có chắc muốn cập nhật ${dataList.length} sản phẩm?`);
                if (ok) {
                    for (const item of dataList) {
                        await updateInventory(item.variant_id, item.warehouse_id, item);
                    }
                    await fetchInventory();
                    toast.success("Cập nhật nhiều sản phẩm thành công");
                    setSelectedInventory([]);
                    setOpenUpsert(false);
                }
            } catch (error) {
                console.log(error);
                toast.error("Cập nhật thất bại");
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
                            Quản lý tồn kho
                        </Typography>
                        <Button
                            variant="gradient"
                            color="green"
                            disabled={selectedInventory.length === 0}
                            onClick={() => setOpenUpsert(true)}
                        >
                            Nhập kho ({selectedInventory.length})
                        </Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                          <div className="flex gap-3 mx-6 p-4">
                            <Input
                                label="Tìm kiếm..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                                crossOrigin={undefined}
                            />
                            <Select
                                label="Lọc theo sản phẩm"
                                value={selectedProduct}
                                onChange={(val) => {
                                    setSelectedProduct(val);
                                    setCurrentPage(1);
                                }}
                            >
                                <Option value="">Tất cả</Option>
                                {productOptions.map((name) => (
                                    <Option key={name} value={name}>
                                        {name}
                                    </Option>
                                ))}
                            </Select>
                        </div>
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    <th className="border-b py-3 px-5 text-center">
                                        <Checkbox
                                            checked={
                                                selectedInventory.length === currentInventory.length &&
                                                currentInventory.length > 0
                                            }
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedInventory(currentInventory);
                                                } else {
                                                    setSelectedInventory([]);
                                                }
                                            }}
                                        />
                                    </th>
                                    {["STT", "Mã kho", "Sản phẩm", "Biến thể", "Số lượng có sẳn", "Số lượng đặt trước"].map(
                                        (el) => (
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
                                        )
                                    )}
                                </tr>
                            </thead>

                            <tbody>
                                {currentInventory.map((item, key) => {
                                    const { warehouse_id, variant_id, variant, warehouse, product, available_qty, reserved_qty } = item;
                                    const className = `text-center py-3 px-5 ${key === currentInventory.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (

                                        <tr key={key}>
                                            <td className="text-center">       
                                                <Checkbox
                                                checked={selectedInventory.some(
                                                    (i) => i.variant_id === item.variant_id && i.warehouse_id === item.warehouse_id
                                                )}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedInventory((prev) => [...prev, item]);
                                                    } else {
                                                        setSelectedInventory((prev) =>
                                                            prev.filter(
                                                                (i) =>
                                                                    !(
                                                                        i.variant_id === item.variant_id &&
                                                                        i.warehouse_id === item.warehouse_id
                                                                    )
                                                            )
                                                        );
                                                    }
                                                }}
                                            />
                                            </td>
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
