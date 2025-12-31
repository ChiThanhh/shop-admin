import {
  HomeIcon,
  UserCircleIcon,
  TableCellsIcon,
  InformationCircleIcon,
  ServerStackIcon,
  RectangleStackIcon,
} from "@heroicons/react/24/solid";
import { Home, Profile, Tables, Notifications, Users, Roles, Categories, Brands, Colors, Sizes, Attributes, Products, Inventory, Warehouses, Prices, Sliders, Orders } from "@/pages/dashboard";
import { SignIn, SignUp } from "@/pages/auth";
import Discounts from "./pages/dashboard/product-manager/discount";
import { Reviews } from "./pages/dashboard/config/review";

const icon = {
  className: "w-5 h-5 text-inherit",
};

export const routes = [
  {
    layout: "dashboard",
    pages: [
      {
        icon: <HomeIcon {...icon} />,
        name: "dashboard",
        path: "/home",
        element: <Home />,
      },
      // {
      //   icon: <UserCircleIcon {...icon} />,
      //   name: "profile",
      //   path: "/profile",
      //   element: <Profile />,
      // },
      {
        icon: <TableCellsIcon {...icon} />,
        name: "tables",
        path: "/tables",
        element: <Tables />,
      },
      // {
      //   icon: <InformationCircleIcon {...icon} />,
      //   name: "notifications",
      //   path: "/notifications",
      //   element: <Notifications />,
      // },
    ],
  },
  {
    title: "Quản lý sản phẩm",
    layout: "dashboard",
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Sản phẩm",
        path: "/product",
        element: <Products />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Chương trình giảm giá",
        path: "/discount",
        element: <Discounts />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Thương hiệu",
        path: "/brand",
        element: <Brands />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Danh mục",
        path: "/category",
        element: <Categories />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Quản lý kích thước",
        path: "/size",
        element: <Sizes />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Quản lý màu sắc",
        path: "/color",
        element: <Colors />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Quản lý thuộc tính",
        path: "/attribute",
        element: <Attributes />,
      },
    ],
  },
  {
    title: "Quản lý đơn hàng",
    layout: "dashboard",
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Quản lý đơn hàng",
        path: "/order",
        element: <Orders />,
      }
    ],
  },
  {
    title: "Quản lý kho - tồn",
    layout: "dashboard",
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Quản lý tồn kho",
        path: "/inventory",
        element: <Inventory />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Quản lý kho",
        path: "/warehouse",
        element: <Warehouses />,
      },
    ],
  },
  {
    title: "Quản lý người dùng",
    layout: "dashboard",
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Người dùng",
        path: "/manager",
        element: <Users />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Quản lý quyền",
        path: "/role",
        element: <Roles />,
      },
    ],
  },
  {
    title: "Thiết lập",
    layout: "dashboard",
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Slider",
        path: "/slider",
        element: <Sliders />,
      },
      {
        icon: <ServerStackIcon {...icon} />,
        name: "Review",
        path: "/review",
        element: <Reviews />,
      },

    ],
  },
  {
    title: "auth pages",
    layout: "auth",
    pages: [
      {
        icon: <ServerStackIcon {...icon} />,
        name: "sign in",
        path: "/sign-in",
        element: <SignIn />,
      },
      {
        icon: <RectangleStackIcon {...icon} />,
        name: "sign up",
        path: "/sign-up",
        element: <SignUp />,
      },
    ],
  },
];

export default routes;
