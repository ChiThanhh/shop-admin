import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
  IconButton,
  Chip,
  Input,
  Select,
  Option,
} from "@material-tailwind/react";
import { Fragment, useEffect, useState } from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  TruckIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { useConfirm } from "@/utils/confirm";
import { Pagination } from "@/utils/pagination";
import { useLoading } from "@/context/loadingContext";
import { deleteOrder, getListOrders, updateOrder } from "@/services/orderService";
import { AnimatePresence, motion } from "framer-motion";

const statusColors = {
  processing: "amber",
  shipping: "blue",
  completed: "green",
  cancelled: "red",
};

const statusLabels = {
  processing: "Đang xử lý",
  shipping: "Đang giao",
  completed: "Hoàn tất",
  cancelled: "Đã hủy",
};

export function Orders() {
  const { withLoading } = useLoading();
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const confirm = useConfirm();
  const [expandedRow, setExpandedRow] = useState(null);

  // State filter
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await getListOrders();
        setOrders(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    withLoading(fetchOrders);
  }, []);

  // Lấy danh sách sản phẩm duy nhất để render option
  const productOptions = Array.from(
    new Set(orders.flatMap((o) => o.items?.map((i) => i.name) || []))
  );

  // Lọc dữ liệu
  const filteredOrders = orders.filter((order) => {
    const matchSearch =
      order.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.items?.some((i) =>
        i.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchProduct =
      !selectedProduct ||
      order.items?.some((i) => i.name === selectedProduct);

    const matchStatus = !selectedStatus || order.status === selectedStatus;

    return matchSearch && matchProduct && matchStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const toggleExpand = (order_id) => {
    setExpandedRow(expandedRow === order_id ? null : order_id);
  };

  const handleDelete = async (id) => {
    const ok = await confirm("Bạn có chắc chắn muốn xóa đơn hàng này?");
    if (!ok) return;
    await withLoading(async () => {
      try {
        await deleteOrder(id);
        setOrders((prev) => prev.filter((order) => order.order_id !== id));
        toast.success("Xóa đơn hàng thành công");
      } catch (error) {
        console.log(error);
        toast.error("Xóa đơn hàng thất bại");
      }
    });
  };

  const handleStatusChange = async (id, newStatus) => {
    await withLoading(async () => {
      try {
        await updateOrder(id, { status: newStatus });
        setOrders((prev) =>
          prev.map((o) =>
            o.order_id === id ? { ...o, status: newStatus } : o
          )
        );
        toast.success("Cập nhật trạng thái thành công");
      } catch (error) {
        console.log(error);
        toast.error("Cập nhật trạng thái thất bại");
      }
    });
  };

  const formatCurrency = (val) =>
    Number(val).toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });

  const formatDate = (val) =>
    new Date(val).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader
          variant="gradient"
          color="gray"
          className="mb-8 p-6 flex justify-between"
        >
          <Typography variant="h6" color="white">
            Quản lý đơn hàng
          </Typography>
        </CardHeader>
        <div>
          <div className="flex gap-3 mx-6 p-4">
            {/* Search */}
            <Input
              label="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              crossOrigin={undefined}
            />

            {/* Lọc theo sản phẩm */}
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

            {/* Lọc theo trạng thái */}
            <Select
              label="Lọc theo trạng thái"
              value={selectedStatus}
              onChange={(val) => {
                setSelectedStatus(val);
                setCurrentPage(1);
              }}
            >
              <Option value="">Tất cả</Option>
              {Object.entries(statusLabels).map(([key, label]) => (
                <Option key={key} value={key}>
                  {label}
                </Option>
              ))}
            </Select>
          </div>
        </div>

        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          <table className="w-full min-w-[640px] table-auto">
            <thead>
              <tr>
                {[
                  "",
                  "#",
                  "Mã đơn",
                  "Trạng thái",
                  "Tổng tiền",
                  "Ngày đặt",
                  "Hành động",
                ].map((el) => (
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
              {currentOrders.map((order, key) => {
                const className = `text-center py-3 px-5 ${
                  key === currentOrders.length - 1
                    ? ""
                    : "border-b border-blue-gray-50"
                }`;

                return (
                  <Fragment key={order.order_id}>
                    <tr>
                      <td className={className}>
                        <IconButton
                          variant="text"
                          onClick={() => toggleExpand(order.order_id)}
                        >
                          {expandedRow === order.order_id ? (
                            <ChevronUpIcon className="h-5 w-5" />
                          ) : (
                            <ChevronDownIcon className="h-5 w-5" />
                          )}
                        </IconButton>
                      </td>
                      <td className={className}>
                        {key + 1 + (currentPage - 1) * itemsPerPage}
                      </td>
                      <td className={className}>
                        <Typography variant="small" className="font-medium">
                          {order.order_id.slice(0, 8)}...
                        </Typography>
                      </td>
                      <td className={className}>
                        <Chip
                          variant="gradient"
                          color={statusColors[order.status] || "gray"}
                          size="sm"
                          value={statusLabels[order.status] || order.status}
                          className="capitalize"
                        />
                      </td>
                      <td className={className}>
                        <Typography
                          variant="small"
                          className="font-medium text-blue-600"
                        >
                          {formatCurrency(order.grand_total)}
                        </Typography>
                      </td>
                      <td className={className}>
                        {formatDate(order.placed_at)}
                      </td>
                      <td className={className + " flex gap-2 justify-center"}>
                        {order.status === "processing" && (
                          <Button
                            size="sm"
                            color="blue"
                            className="flex items-center gap-1"
                            onClick={() =>
                              handleStatusChange(order.order_id, "shipping")
                            }
                          >
                            <TruckIcon className="h-4 w-4" /> Giao hàng
                          </Button>
                        )}
                        {order.status === "shipping" && (
                          <Button
                            size="sm"
                            color="green"
                            className="flex items-center gap-1"
                            onClick={() =>
                              handleStatusChange(order.order_id, "completed")
                            }
                          >
                            <CheckCircleIcon className="h-4 w-4" /> Xác nhận đã
                            giao
                          </Button>
                        )}
                      </td>
                    </tr>

                    {/* Expandable Row */}
                    <AnimatePresence>
                      {expandedRow === order.order_id && (
                        <tr>
                          <td colSpan={7} className="p-0">
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden bg-gray-50 p-4"
                            >
                              {/* Thông tin đơn hàng */}
                              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                                <div>
                                  <p>
                                    <b>Người nhận:</b> {order.phone || "—"}
                                  </p>
                                  <p>
                                    <b>Địa chỉ thanh toán:</b>{" "}
                                    {order.billing_address}
                                  </p>
                                </div>
                                <div>
                                  <p>
                                    <b>Thanh toán:</b> {order.payment_method}
                                  </p>
                                  <p>
                                    <b>Giao hàng:</b> {order.shipping_method}
                                  </p>
                                  {order.coupon_code && (
                                    <p>
                                      <b>Mã KM:</b> {order.coupon_code}{" "}
                                      <span className="text-gray-500">
                                        ({order.promo_snapshot})
                                      </span>
                                    </p>
                                  )}
                                  {order.note && (
                                    <p>
                                      <b>Ghi chú:</b> {order.note}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Danh sách sản phẩm */}
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm border">
                                  <thead className="bg-gray-100">
                                    <tr>
                                      <th className="px-3 py-2 border">Ảnh</th>
                                      <th className="px-3 py-2 border">
                                        Tên SP
                                      </th>
                                      <th className="px-3 py-2 border">Màu</th>
                                      <th className="px-3 py-2 border">Size</th>
                                      <th className="px-3 py-2 border">SL</th>
                                      <th className="px-3 py-2 border">
                                        Đơn giá
                                      </th>
                                      <th className="px-3 py-2 border">Tổng</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {order.items?.map((item) => (
                                      <tr
                                        key={item.order_item_id}
                                        className="text-center"
                                      >
                                        <td className="border px-3 py-2">
                                          <img
                                            src={item.thumbnail}
                                            alt={item.name}
                                            className="w-12 h-12 object-cover rounded"
                                          />
                                        </td>
                                        <td className="border px-3 py-2 text-left">
                                          {item.name}
                                        </td>
                                        <td className="border px-3 py-2">
                                          {item.color || "—"}
                                        </td>
                                        <td className="border px-3 py-2">
                                          {item.size || "—"}
                                        </td>
                                        <td className="border px-3 py-2">
                                          {item.qty}
                                        </td>
                                        <td className="border px-3 py-2 text-blue-600 font-medium">
                                          {formatCurrency(item.unit_price)}
                                        </td>
                                        <td className="border px-3 py-2 font-semibold">
                                          {formatCurrency(item.total_amount)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              {/* Tổng cộng */}
                              <div className="mt-4 text-right text-sm">
                                <p>
                                  Tạm tính:{" "}
                                  <b>{formatCurrency(order.subtotal)}</b>
                                </p>
                                {order.discount_total > 0 && (
                                  <p>
                                    Giảm giá:{" "}
                                    <b className="text-red-600">
                                      - {formatCurrency(order.discount_total)}
                                    </b>
                                  </p>
                                )}
                                {order.shipping_fee > 0 && (
                                  <p>
                                    Phí ship:{" "}
                                    <b>
                                      {formatCurrency(order.shipping_fee)}
                                    </b>
                                  </p>
                                )}
                                {order.tax_total > 0 && (
                                  <p>
                                    Thuế:{" "}
                                    <b>{formatCurrency(order.tax_total)}</b>
                                  </p>
                                )}
                                <p className="text-lg mt-2">
                                  Tổng thanh toán:{" "}
                                  <b className="text-blue-600">
                                    {formatCurrency(order.grand_total)}
                                  </b>
                                </p>
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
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
  );
}

export default Orders;
