import axios from "axios";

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
    
    console.log({user, token});
    return { user, token };
    

  } catch (error) {
    console.error("Error:", error);
  }
}

login("lucas@corp.com", "Lucas1$");