import axios from "axios";
import { cookies } from "next/headers";

export async function getCurrentUser() {
  try {

    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;
    const email = cookieStore.get("user-email")?.value;

    if (!token || !email) return null;


    const userResponse = await axios.get('http://localhost:8080/member/search', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: { email }
    });

    const user = userResponse.data.content[0];
    //console.log(user);

    return user;

  } catch (error) {
    console.error(error);
  }
}


