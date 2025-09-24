import { jwtDecode } from "jwt-decode";

const ACCESS_TOKEN_KEY= import.meta.env.JWT_ACCESS_SECRET;


export function isValidToken(token) {
  if(!token) return false;
  try {
    const decoded = jwtDecode(token);
    const currentTime = Date.now() /1000;
    return decoded.exp > currentTime;
  } catch (error){
    console.error("Invalid token:", error);
    return false;
  }
}

//Lưu token vào sesstionStorate
export function setSesstion(token) {
  if (token && isValidToken(token)) {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    //tự động clear khi hết hạn
    const {exp} = jwtDecode(token);
    tokenExpired(exp);
  } else {
    clearSession();
  }
}
//Xóa token +  redirect

export function clearSesstion() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}

//Tự động logout khi token hết hạn
export function tokenExpired(exp) {
  const now = Date.now();
  const exprireTime = exp * 1000;
  const timeout = exprireTime - now;
  if(timeout > 0) {
    setTimeout(() => {
      alert("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!");
      clearSesstion();
      window.location.href = "/auth/sign-in";
    }, timeout);
  }
}

//Lấy token trong sesstionStorate
export function getToken() {
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}