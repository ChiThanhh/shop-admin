import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";
import { useEffect, useState } from "react";
import { createRole, deleteRole, getListRole, updateRole } from "@/services/roleService";
import { RoleUpsertDialog } from "./roleUpsertDialog";
import { toast } from "sonner";
import { useConfirm } from "@/utils/confirm";
import { Pagination } from "@/utils/pagination";
import { useLoading } from "@/context/loadingContext";

export function Roles() {
  const { withLoading } = useLoading();
  const [roles, setRoles] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [openUpsert, setOpenUpsert] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const confirm = useConfirm();
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await getListRole();
        setRoles(response.data);

      } catch (error) {
        console.log(error);
      }
    };
  withLoading(fetchRoles);
  }, []);

  // Tính toán phân trang
  const totalPages = Math.ceil(roles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentRoles = roles.slice(startIndex, startIndex + itemsPerPage);



  const handleCreate = () => {
    setSelectedRole(null);
    setOpenUpsert(true);
  };

  const handleEdit = (role) => {
    setSelectedRole(role);
    setOpenUpsert(true);
  };

  const handleSubmit = async (data) => {
    await withLoading(async () => {
    if (selectedRole) {
      try {
        console.log(selectedRole);
        const res = await updateRole(selectedRole.role_id, data);
        setRoles((prev) =>
          prev.map((role) => (role.role_id === selectedRole.role_id ? res.data : role))
        );
        toast.success("Cập nhật quyền thành công");
        const resetData = { code: "", name: "" }
        setSelectedRole(resetData);
      } catch (error) {
        console.log(error);
        toast.error("Cập nhật quyền thất bại");
      }
    } else {
      try {
        const res = await createRole(data);
        setRoles((prev) => [...prev, res.data]);
        toast.success("Tạo quyền thành công");
      } catch (error) {
        console.log(error);
        toast.error("Tạo quyền thất bại");
      }
    }
    })
  };

  const handleDelete = async (id) => {
    const ok = await confirm("Bạn có chắc chắn muốn xóa quyền này?");
    await withLoading(async () => {
    if (ok) {
      try {
        const res = await deleteRole(id);
        setRoles((prev) => prev.filter((role) => role.role_id !== id));
        toast.success("Xóa quyền thành công");
      } catch (error) {
        console.log(error);
        toast.error("Xóa quyền thất bại");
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
              Quản lý quyền
            </Typography>
            <Button color="white" onClick={handleCreate}>Thêm mới</Button>
          </CardHeader>
          <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
            <table className="w-full min-w-[640px] table-auto">
              <thead>
                <tr>
                  {["STT","Mã code", "Tên vai trò", "Hành động"].map((el) => (
                    <th
                      key={el}
                      className="border-b border-blue-gray-50 py-3 px-5 text-left"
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
                {currentRoles.map(({ role_id, code, name }, key) => {
                  const className = `py-3 px-5 ${key === currentRoles.length - 1
                    ? ""
                    : "border-b border-blue-gray-50"
                    }`;

                  return (
                    
                    <tr key={code}>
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
                        <Typography className="text-xs font-normal text-blue-gray-500">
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
                        <Button
                          variant="text"
                          color="blue"
                          className="mr-2"
                          onClick={() => handleEdit({ role_id, code, name })}
                        >
                          Chỉnh sữa
                        </Button>
                        <Button
                          variant="text"
                          color="red"
                          onClick={() => handleDelete(role_id)}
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
      <RoleUpsertDialog
        open={openUpsert}
        onClose={() => setOpenUpsert(false)}
        onSubmit={handleSubmit}
        initialData={selectedRole}
      />
    </>
  );
}

export default Roles;
