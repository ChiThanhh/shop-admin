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
import { getListPrice, updatePrice } from "@/services/priceService";
import { PriceUpsertDialog } from "./priceUpsertDialog";
import { useLoading } from "@/context/loadingContext";

export function Prices() {
    const { withLoading } = useLoading();
    const [prices, setPrices] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [selectedPrice, setSelectedPrice] = useState(null);
    const confirm = useConfirm();

    useEffect(() => {
        const fetchPrices = async () => {
            try {
                const response = await getListPrice();
                setPrices(response.data);

            } catch (error) {
                console.log(error);
            }
        };
        withLoading(fetchPrices);
    }, []);

    const totalPages = Math.ceil(prices.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentPrices = prices.slice(startIndex, startIndex + itemsPerPage);


    const handleEdit = (price) => {
        setSelectedPrice(price);
        setOpenUpsert(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
        if (selectedPrice) {

            try {
                const res = await updatePrice(selectedPrice.price_id, data);
                setPrices((prev) =>
                    prev.map((price) => (price.price_id === selectedPrice.price_id ? res.data : price))
                );
                toast.success("Cập nhật giá thành công");
                const resetData = { list_amount: "", currency: "" };
                setSelectedPrice(resetData);
                setOpenUpsert(false);


            } catch (error) {
                console.log(error);
                toast.error("Cập nhật giá thất bại");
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
                            Quản lý giá
                        </Typography>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Sản phẩm", "Biến thể", "Giá", "Đơn vị", "Hành động"].map((el) => (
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
                                {currentPrices.map(({ price_id, product_name, variant_sku, list_amount, currency }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentPrices.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={price_id}>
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
                                                    {product_name}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {variant_sku}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {list_amount}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {currency}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ price_id, product_name, variant_sku, list_amount, currency })}
                                                >
                                                    Cập nhật giá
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
            <PriceUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedPrice}
            />
        </>
    );
}

export default Prices;
