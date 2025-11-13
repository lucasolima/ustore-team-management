import axios from "axios";
//import { cookies } from "next/headers";

export async function getMembersCount() {
  try {

    //const cookieStore = await cookies();
    //const token = cookieStore.get("auth-token")?.value;
    //const email = cookieStore.get("user-email")?.value;

    //if (!token || !email) return null;

    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJUZWFtIE1hbmFnZW1lbnQgQXBwIiwic3ViIjoibHVjYXNAY29ycC5jb20iLCJleHAiOjE3NjMwMDg0MDQsInR5cGUiOiJhY2Nlc3MifQ.xWeiOghl7La1DfHY0QN_f0PUjMpktRkhX28dROxf0QA"

    const userResponse = await axios.get('http://localhost:8080/member/search', {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    });

    const membersCount = userResponse.data.content.length;
    //console.log(membersCount);

    return membersCount;

  } catch (error) {
    console.error(error);
  }
}
