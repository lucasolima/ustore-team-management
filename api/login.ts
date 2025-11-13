import axios from "axios";
import Cookies from "js-cookie";


export async function login(email: string, password: string) {
  try {
    const tokenResponse = await axios.post("http://localhost:8080/auth/login", { email, password });
    const token = tokenResponse.data.accessToken;

    const userResponse = await axios.get("http://localhost:8080/member/search", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: { email }
    });

    const user = userResponse.data.content[0];

    Cookies.set("auth-token", token, { expires: 7 })
    Cookies.set("user-email", email, { expires: 7 })

    //localStorage.setItem("auth-token", token);
    //localStorage.setItem("user-email", user.email);

    //console.log({ user, token });

    return { user, token };


  } catch (error) {
    console.error("Error:", error);
  }
}
