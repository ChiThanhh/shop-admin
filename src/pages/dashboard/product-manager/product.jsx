import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Button,
    Checkbox,
} from "@material-tailwind/react";
import { Fragment, useEffect, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/utils/confirm";
import { Pagination } from "@/utils/pagination";
import { ProductUpsertDialog } from "./productUpsertDialog";
import { createProduct, deleteProduct, getListProduct, updateProduct } from "@/services/productService";
import { uploadFile } from "@/services/uploadService";
import { getListBrand } from "@/services/brandService";
import { getListCategory } from "@/services/categoryService";
import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { createProductvariant, createVariantBulk, deleteProductvariant, getListProductvariant, getListProductvariantId, updateProductvariant, updateVariantBulk } from "@/services/productVariantService";
import { ProductVariantUpsertDialog } from "./productVariantUpsertDialog";
import { getListAttribute, getListAttributeValue } from "@/services/attributeService";
import { getListColor } from "@/services/colorService";
import { getListSize } from "@/services/sizeService";
import { useLoading } from "@/context/loadingContext";
import { createImage } from "@/services/imageService";
import { updatePrice } from "@/services/priceService";
import { PriceUpsertDialog } from "./priceUpsertDialog";
import { set } from "zod";

export function Products() {
    const { withLoading } = useLoading();
    const [products, setProducts] = useState([]);
    const [brands, setBrands] = useState([]);
    const [categories, setCategories] = useState([]);
    const [variants, setVariants] = useState([]);
    const [attributes, setAttributes] = useState([]);
    const [colors, setColors] = useState([]);
    const [sizes, setSizes] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [openUpsert, setOpenUpsert] = useState(false);
    const [openVariantUpsert, setOpenVariantUpsert] = useState(false);
    const [openPriceUpsert, setOpenPriceUpsert] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [selectedVariantIds, setSelectedVariantIds] = useState([]);
    const [expandedRow, setExpandedRow] = useState(null);
    const confirm = useConfirm();

    const toggleExpand = async (product_id) => {
        if (expandedRow === product_id) {
            setExpandedRow(null);
            return;
        }
        await withLoading(async () => {
            try {
                const res = await getListProductvariantId(product_id);
                setVariants(res.data);
                setExpandedRow(product_id);

            } catch (error) {
                console.error(error);
            }
        });
    };

    const toggleSelectVariant = (variantId) => {
        setSelectedVariantIds((prev) => {
            if (prev.includes(variantId)) return prev.filter((id) => id !== variantId);
            return [...prev, variantId];
        });
    };

    const selectAllVariants = () => {
        if (variants.length && selectedVariantIds.length === variants.length) {
            setSelectedVariantIds([]);
        } else {
            setSelectedVariantIds(variants.map((v) => v.variant_id));
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await getListProduct();
            const resbrands = await getListBrand();
            const rescategories = await getListCategory();
            const resattr = await getListAttributeValue();

            const rescolors = await getListColor();
            const ressizes = await getListSize();
            setProducts(response.data);
            setBrands(resbrands.data);
            setCategories(rescategories.data);
            setAttributes(resattr.data);

            setColors(rescolors.data);
            setSizes(ressizes.data);
            if (expandedRow) {
                const resVariants = await getListProductvariantId(expandedRow);
                setVariants(resVariants.data);
            }
        } catch (error) {
            console.log(error);
        }
    };
    useEffect(() => {
        withLoading(fetchProducts);
    }, []);

    const totalPages = Math.ceil(products.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentProducts = products.slice(startIndex, startIndex + itemsPerPage);

    const handleCreate = () => {
        setSelectedProduct(null);
        setOpenUpsert(true);
    };

    const handleEdit = (product) => {
        setSelectedProduct(product);
        setOpenUpsert(true);
    };
    const handleCreateVariant = () => {
        setSelectedVariant(null);
        setOpenVariantUpsert(true);
    };

    const handleEditVariant = (variant) => {
        setSelectedVariant(variant);
        setOpenVariantUpsert(true);
    };

    const handleEditPrice = (variant) => {
        // Prepare initial data for price dialog
        const initial = {
            ...variant,
            price_id: variant.price_id,
            list_amount: variant.price ?? "",
            currency: variant.currency ?? "VND",
        };
        setSelectedVariant(initial);
        setOpenPriceUpsert(true);
    }
    const handleOpenBulkPrice = () => {
        // prepare an initial payload for bulk price dialog (no price_id)
        const initial = { list_amount: "", currency: "VND" };
        setSelectedVariant(initial);
        setOpenPriceUpsert(true);
    };
    const handleSubmitPrice = async (data) => {
        await withLoading(async () => {
            try {
                const payload = { list_amount: data.list_amount, currency: data.currency };

                // If selectedVariantIds exist, treat this as bulk update for those variant ids
                if (Array.isArray(selectedVariantIds) && selectedVariantIds.length) {
                    // For each selected variant, if it has price_id use updatePrice
                    // Otherwise, try to call updatePrice only when price_id exists.
                    // (API does not expose createPrice here; if needed, backend should support creating price via variant endpoint.)
                    for (const vid of selectedVariantIds) {
                        const v = variants.find((x) => x.variant_id === vid);
                        if (!v) continue;
                        if (v.price_id) {
                            await updatePrice(v.price_id, payload);
                        } else {
                            // fallback: if variant has no price_id, try updating variant with price fields
                            // Some backends accept a price payload on variant update; try a best-effort call
                            try {
                                await updateProductvariant(v.variant_id, { price: data.list_amount, currency: data.currency });
                            } catch (err) {
                                // ignore - can't create price; continue
                                console.warn('Unable to set price for variant', v.variant_id, err);
                            }
                        }
                    }

                    toast.success("Cập nhật giá cho các biến thể thành công");
                    await fetchProducts();
                    setSelectedVariantIds([]);
                    setOpenPriceUpsert(false);
                    return;
                }

                // single update flow (existing behavior)
                const priceId = selectedVariant?.price_id;
                if (!priceId) {
                    throw new Error("Thiếu price_id của biến thể");
                }
                await updatePrice(priceId, payload);
                toast.success("Cập nhật giá thành công");
                await fetchProducts();
                setOpenPriceUpsert(false);
            } catch (error) {
                console.error(error);
                toast.error("Cập nhật giá thất bại");
            }
        });
    };
    const handleSubmit = async (data) => {
        await withLoading(async () => {
            try {
                let imageUrls = [];

                if (Array.isArray(data.img_urls) && data.img_urls.length) {
                    for (let idx = 0; idx < data.img_urls.length; idx++) {
                        const f = data.img_urls[idx];
                        if (f instanceof File) {
                            const up = await uploadFile(f, "manager/products");
                            imageUrls.push(up.url);

                            if (selectedProduct) {
                                await createImage({
                                    product_id: selectedProduct.product_id,
                                    url: up.url,
                                    alt: data.name || "",
                                    sort_order: idx,
                                });
                            }
                        } else if (typeof f === "string") {
                            imageUrls.push(f);
                        }
                    }
                }

                if (selectedProduct) {
                    // --- UPDATE ---
                    const payload = { ...data, img_urls: imageUrls };

                    const res = await updateProduct(selectedProduct.product_id, payload);

                    setProducts((prev) =>
                        prev.map((p) =>
                            p.product_id === selectedProduct.product_id ? res.data : p
                        )
                    );

                    toast.success("Cập nhật sản phẩm thành công");
                } else {
                    // --- CREATE ---
                    const payload = { ...data, img_urls: imageUrls };
                    const res = await createProduct(payload);

                    if (Array.isArray(imageUrls) && imageUrls.length) {
                        for (let idx = 0; idx < imageUrls.length; idx++) {
                            await createImage({
                                product_id: res.data.product_id,
                                url: imageUrls[idx],
                                alt: data.name || "",
                                sort_order: idx,
                            });
                        }
                    }

                    setProducts((prev) => [...prev, res.data]);
                    toast.success("Tạo sản phẩm thành công");
                }

                await fetchProducts();
                setSelectedProduct(null);
            } catch (error) {
                console.error(error);
                toast.error(
                    selectedProduct
                        ? "Cập nhật sản phẩm thất bại"
                        : "Tạo sản phẩm thất bại"
                );
            }
        });
    };


    const handleSubmitVariant = async (data) => {
        await withLoading(async () => {
            if (selectedVariant) {
                try {

                    const res = await updateVariantBulk(data);
                    setVariants((prev) =>
                        prev.map((variant) => (variant.variant_id === selectedVariant.variant_id ? res.data.find(v => v.variant_id === selectedVariant.variant_id) : variant))
                    );
                    await fetchProducts();
                    toast.success("Cập nhật biến thể sản phẩm thành công");
                    const resetData = { sku: "", barcode: "", weight: "", product_id: "", color_id: [], size_id: [], additional: [] };
                    setSelectedVariant(resetData);
                } catch (error) {
                    console.log(error);
                    toast.error("Cập nhật sản phẩm thất bại");
                }
            } else {
                try {

                    const res = await createVariantBulk(data);
                    setVariants((prev) => [...prev, res.data]);
                    toast.success("Tạo biến thể sản phẩm thành công");
                    await fetchProducts();
                    const resetData = { sku: "", barcode: "", weight: "", product_id: "", color_id: [], size_id: [], additional: [] };
                    setSelectedVariant(resetData);
                } catch (error) {
                    console.log(error);
                    toast.error("Tạo sản phẩm thất bại");
                }
            }
        });
    };

    const handleDelete = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa sản phẩm này?");
        await withLoading(async () => {
            if (ok) {
                try {
                    const res = await deleteProduct(id);
                    setProducts((prev) => prev.filter((product) => product.product_id !== id));
                    toast.success("Xóa sản phẩm thành công");
                } catch (error) {
                    console.log(error);
                    toast.error("Xóa sản phẩm thất bại");
                }
            }
        });
    };
    const handleDeleteVariant = async (id) => {
        const ok = await confirm("Bạn có chắc chắn muốn xóa biến thể sản phẩm này?");
        await withLoading(async () => {
            if (ok) {
                try {
                    const res = await deleteProductvariant(id);
                    setVariants((prev) => prev.filter((variant) => variant.variant_id !== id));
                    toast.success("Xóa biến thể sản phẩm thành công");
                } catch (error) {
                    console.log(error);
                    toast.error("Xóa biến thể sản phẩm thất bại");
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
                            Quản lý sản phẩm
                        </Typography>
                        <div>
                            <Button color="white" onClick={handleCreate} size="sm">Thêm mới</Button>
                            <Button color="white" onClick={handleCreateVariant} size="sm" className="ml-5">Thêm mới biến thể</Button>
                        </div>
                    </CardHeader>
                    <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                        <table className="w-full min-w-[640px] table-auto">
                            <thead>
                                <tr>
                                    {["", "STT", "Ảnh", "Tên sản phẩm", "Đường dẫn", "Thương hiệu", "Danh mục", "Giới tính", "Chất liệu", "Kiểu dáng", "Hướng dẫn bảo quản", "Hành động"].map((el) => (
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
                                {currentProducts.map(({ product_id, slug, category_id, thumbnail_url, category_name, brand_name, name, brand_id, description, gender, material, fit, care_instructions, status, additional_values, colors, sizes }, key) => {
                                    const className = `text-center py-3 px-5 ${key === currentProducts.length - 1
                                        ? ""
                                        : "border-b border-blue-gray-50"
                                        }`;

                                    return (
                                        <Fragment key={product_id}>
                                            <tr >


                                                <td className={className}>
                                                    <Button
                                                        size="sm"
                                                        variant="text"
                                                        onClick={() => toggleExpand(product_id)}
                                                        className="flex items-center justify-center"
                                                    >
                                                        {expandedRow === product_id ? (
                                                            <ChevronDownIcon className="w-4 h-4" />
                                                        ) : (
                                                            <ChevronRightIcon className="w-4 h-4" />
                                                        )}
                                                    </Button>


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
                                                    <img src={thumbnail_url} alt={name} className="w-16 h-16 object-cover" />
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
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-semibold"
                                                    >
                                                        {brand_name}
                                                    </Typography>
                                                </td>
                                                <td className={className}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-semibold"
                                                    >
                                                        {category_name}
                                                    </Typography>
                                                </td>

                                                <td className={className}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-semibold"
                                                    >
                                                        {gender}
                                                    </Typography>
                                                </td>

                                                <td className={className}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-semibold"
                                                    >
                                                        {material}
                                                    </Typography>
                                                </td>
                                                <td className={className}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-semibold"
                                                    >
                                                        {fit}
                                                    </Typography>
                                                </td>
                                                <td className={className}>
                                                    <Typography
                                                        variant="small"
                                                        color="blue-gray"
                                                        className="font-semibold"
                                                    >
                                                        {care_instructions}
                                                    </Typography>
                                                </td>
                                                <td className={className}>
                                                    <Button
                                                        variant="text"
                                                        color="blue"
                                                        className="mr-2"
                                                        onClick={() => handleEdit({ product_id, slug, name, category_id, brand_id, description, gender, material, fit, care_instructions, status })}
                                                    >
                                                        Chỉnh sữa
                                                    </Button>
                                                    <Button
                                                        variant="text"
                                                        color="red"
                                                        onClick={() => handleDelete(product_id)}
                                                    >
                                                        Xóa
                                                    </Button>
                                                </td>
                                            </tr>
                                            {expandedRow === product_id && (
                                                <tr >
                                                    <td colSpan={12} className="bg-gray-50 p-2 ">
                                                        <table className="w-full text-sm border">
                                                            <thead>
                                                                <tr className="bg-gray-200">
                                                                    <th className="border p-2">
                                                                        <Checkbox type="checkbox" checked={variants.length && selectedVariantIds.length === variants.length} onChange={selectAllVariants} />
                                                                    </th>
                                                                    <th className="border p-2">SKU</th>
                                                                    <th className="border p-2">Mã vạch</th>
                                                                    <th className="border p-2">Trọng lượng</th>
                                                                    <th className="border p-2">Màu</th>
                                                                    <th className="border p-2">Size</th>
                                                                    <th className="border p-2">Thuộc tính</th>
                                                                    <th className="border p-2">Giá</th>
                                                                    <th className="border p-2">Hành động</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {variants.map((variant, idx) => (
                                                                    <tr key={idx}>
                                                                        <td className="border p-2 text-center">
                                                                            <Checkbox type="checkbox" checked={selectedVariantIds.includes(variant.variant_id)} onChange={() => toggleSelectVariant(variant.variant_id)} />
                                                                        </td>
                                                                        <td className="border p-2 text-center">{variant.sku}</td>
                                                                        <td className="border p-2 text-center">{variant.barcode}</td>
                                                                        <td className="border p-2 text-center">{variant.weight_gram}</td>

                                                                        <td className="border p-2 text-center">
                                                                            {variant.colors?.map((c) => c.name).join(", ")}
                                                                        </td>

                                                                        <td className="border p-2 text-center">
                                                                            {variant.sizes?.map((s) => s.name).join(", ")}
                                                                        </td>

                                                                        <td className="border p-2 text-center">
                                                                            {variant.additional_values?.map((a) => a.name).join(", ")}
                                                                        </td>
                                                                        <td className="border p-2 text-center">
                                                                            {new Intl.NumberFormat("vi-VN", {
                                                                                style: "currency",
                                                                                currency: "VND",
                                                                            }).format(variant.price)}
                                                                        </td>

                                                                        <td className="border p-2 text-center">
                                                                            <Button
                                                                                variant="text"
                                                                                size="sm"
                                                                                color="green"
                                                                                onClick={() => handleEditPrice(variant)}
                                                                            >
                                                                                Giá
                                                                            </Button>
                                                                            <Button
                                                                                variant="text"
                                                                                size="sm"
                                                                                color="blue"
                                                                                onClick={() => handleEditVariant({
                                                                                    variant_id: variant.variant_id,
                                                                                    product_id: variant.product_id,
                                                                                    sku: variant.sku,
                                                                                    barcode: variant.barcode,
                                                                                    weight_gram: variant.weight_gram,
                                                                                    color_id: variant.colors?.map((c) => c.id),
                                                                                    size_id: variant.sizes?.map((s) => s.id),
                                                                                    additional: variant.additional_values?.map((a) => a.id)
                                                                                })}                                                                            >
                                                                                Chỉnh sửa
                                                                            </Button>
                                                                            <Button
                                                                                variant="text"
                                                                                color="red"
                                                                                size="sm"
                                                                                onClick={() => handleDeleteVariant(variant.variant_id)}
                                                                            >
                                                                                Xóa
                                                                            </Button>
                                                                        </td>
                                                                    </tr>
                                                                ))}

                                                            </tbody>
                                                        </table>
                                                        {selectedVariantIds.length > 0 && (
                                                            <div className="mt-2 flex justify-end">
                                                                <Button size="sm" color="green" onClick={handleOpenBulkPrice}>Giá nhiều ({selectedVariantIds.length})</Button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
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
            <ProductUpsertDialog
                open={openUpsert}
                onClose={() => setOpenUpsert(false)}
                onSubmit={handleSubmit}
                initialData={selectedProduct}
                brands={brands}
                categories={categories}
            />
            <ProductVariantUpsertDialog
                open={openVariantUpsert}
                onClose={() => setOpenVariantUpsert(false)}
                onSubmit={handleSubmitVariant}
                initialData={selectedVariant}
                products={products}
                attributes={attributes}
                colors={colors}
                sizes={sizes}
            />
            <PriceUpsertDialog
                open={openPriceUpsert}
                onClose={() => setOpenPriceUpsert(false)}
                onSubmit={handleSubmitPrice}
                initialData={selectedVariant}
            />
        </>
    );
}

export default Products;
