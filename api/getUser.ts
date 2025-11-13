import axios from 'axios';

export async function getUser(token: string, email: string) {
  try {
    const response = await axios.get("http://localhost:8080/member/search", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: { email }
    });

    return response.data.content[0];

  } catch (error) {
    console.error("Error fetching user:", error);
    throw error;
  }
}
