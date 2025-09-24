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
import { createAttribute, createAttributeValue, deleteAttribute, deleteAttributeValue, getListAttribute, getListAttributeValue, updateAttribute, updateAttributeValue } from "@/services/attributeService";
import { AttributeUpsertDialog } from "./attributeUpsertDialog";
import { AttributeValueUpsertDialog } from "./attributeValueUpsertDialog";
import { useLoading } from "@/context/loadingContext";

export function Attributes() {
    const { withLoading } = useLoading();
    const [attributes, setAttributes] = useState([]);
    const [attributeValues, setAttributeValues] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [currentPageValue, setCurrentPageValue] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [openUpsertValue, setOpenUpsertValue] = useState(false);
    const [selectedAttribute, setSelectedAttribute] = useState(null);
    const [selectedAttributeValue, setSelectedAttributeValue] = useState(null);
    const confirm = useConfirm();


    const fetchAttributes = async () => {
        try {
            const response = await getListAttribute();
            const responseValue = await getListAttributeValue();
            setAttributes(response.data);
            setAttributeValues(responseValue.data);
        } catch (error) {
            console.log(error);
        }
    };
    useEffect(() => {
        withLoading(fetchAttributes);
    }, []);

    const totalPages = Math.ceil(attributes.length / itemsPerPage);
    const totalPagesValue = Math.ceil(attributeValues.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const startIndexValue = (currentPageValue - 1) * itemsPerPage;
    const currentAttributes = attributes.slice(startIndex, startIndex + itemsPerPage);
    const currentAttributeValues = attributeValues.slice(startIndexValue, startIndexValue + itemsPerPage);

    const handleCreate = () => {
        setSelectedAttribute(null);
        setOpenUpsert(true);
    };

    const handleEdit = (attribute) => {
        setSelectedAttribute(attribute);
        setOpenUpsert(true);
    };
    const handleCreateValue = () => {
        setSelectedAttributeValue(null);
        setOpenUpsertValue(true);
    };

    const handleEditValue = (attributeValue) => {
        setSelectedAttributeValue(attributeValue);
        setOpenUpsertValue(true);
    };

    const handleSubmit = async (data) => {
        await withLoading(async () => {
        if (selectedAttribute) {
            try {
                await updateAttribute(selectedAttribute.attribute_id, data);

                toast.success("Cập nhật thuộc tính thành công");
                await fetchAttributes();
                const resetData = { name: "", code: "" };
                setSelectedAttribute(resetData);

            } catch (error) {
                console.log(error);
                toast.error("Cập nhật thuộc tính thất bại");
            }
        } else {
            try {
                await createAttribute(data);

                toast.success("Tạo thuộc tính thành công");
                const resetData = { name: "", code: "" }
                await fetchAttributes();
                setSelectedAttribute(resetData);

            } catch (error) {
                console.log(error);
                toast.error("Tạo thuộc tính thất bại");
            }
        }
        });
    };
    const handleSubmitValue = async (data) => {
        await withLoading(async () => {
        if (selectedAttributeValue) {
            try {
                const res = await updateAttributeValue(selectedAttributeValue.value_id, data);
                setAttributeValues((prev) =>
                    prev.map((attributeValue) => (attributeValue.value_id === selectedAttributeValue.value_id ? res.data : attributeValue))
                );
                await fetchAttributes();
                toast.success("Cập nhật chi tiết thuộc tính thành công");
                const resetData = { attribute_id: "", value: "", sort_order: "" }; setSelectedAttributeValue(resetData);
            } catch (error) {
                console.log(error);
                toast.error("Cập nhật thuộc tính thất bại");
            }
        } else {
            try {
                const res = await createAttributeValue(data);
                setAttributeValues((prev) => [...prev, res.data]);
                await fetchAttributes();
                toast.success("Tạo chi tiết thuộc tính thành công");
                const resetData = { attribute_id: "", value: "", sort_order: "" };
                setSelectedAttributeValue(resetData);
            } catch (error) {
                console.log(error);
                toast.error("Tạo thuộc tính thất bại");
            }
        }
        });
    };

    const handleDelete = async (attribute_id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa thuộc tính này?");
        await withLoading(async () => {
        if (ok) {
            try {
                const res = await deleteAttribute(attribute_id);
                setAttributes((prev) => prev.filter((attribute) => attribute.attribute_id !== attribute_id));
                toast.success("Xóa thuộc tính thành công");
            } catch (error) {
                console.log(error);
                toast.error("Xóa thuộc tính thất bại");
            }
        }
        });
    };

    const handleDeleteValue = async (value_id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa chi tiết thuộc tính này?");
        await withLoading(async () => {
        if (ok) {
            try {
                const res = await deleteAttributeValue(value_id);
                setAttributeValues((prev) => prev.filter((attributeValue) => attributeValue.value_id !== value_id));
                toast.success("Xóa chi tiết thuộc tính thành công");
            } catch (error) {
                console.log(error);
                toast.error("Xóa chi tiết thuộc tính thất bại");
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
                            Quản lý thuộc tính
                        </Typography>
                        <Button color="white" size="sm" onClick={handleCreate}>Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT", "Mã thuộc tính", "Tên thuộc tính", "Hành động"].map((el) => (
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
                                {currentAttributes.map(({ attribute_id, code, name, }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentAttributes.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={attribute_id}>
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
                                                    {code}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Button
                                                    variant="text"
                                                    color="blue"
                                                    className="mr-2"
                                                    onClick={() => handleEdit({ attribute_id, code, name })}
                                                >
                                                    Chỉnh sữa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDelete(attribute_id)}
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
                {/* chi tiết thuộc tính */}
                <Card>
                    <CardHeader
                        variant="gradient"
                        color="gray"
                        className="mb-8 p-6 flex justify-between"
                    >
                        <Typography variant="h6" color="white">
                            Chi tiết thuộc tính
                        </Typography>
                        <Button color="white" size="sm" onClick={handleCreateValue}>Thêm mới</Button>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["STT","Tên chi tiết", "Thuộc", "Sắp xếp", "Hành động"].map((el) => (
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
                                {currentAttributeValues.map(({ value_id, attribute_id, value, sort_order, attribute_name }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentAttributeValues.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <tr key={value_id}>
                                            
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
                                                    {value}
                                                </Typography>
                                            </td>
                                            <td className={className}>
                                                <Typography
                                                    variant="small"
                                                    color="blue-gray"
                                                    className="font-semibold"
                                                >
                                                    {attribute_name}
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
                                                    onClick={() => handleEditValue({ value_id, attribute_id, value, sort_order, attribute_name })}
                                                >
                                                    Chỉnh sữa
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="red"
                                                    onClick={() => handleDeleteValue(value_id)}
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
                            currentPage={currentPageValue}
                            totalPages={totalPagesValue}
                            onPageChange={setCurrentPageValue}
                        />
                    </CardBody>
                </Card>

            </div>
            <AttributeUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedAttribute}
            />
            <AttributeValueUpsertDialog
                open={openUpsertValue}
                onClose={() => setOpenUpsertValue(false)}
                onSubmit={handleSubmitValue}
                dataAttribute={attributes}
                initialData={selectedAttributeValue}
            />
        </>
    );
}

export default Attributes;
