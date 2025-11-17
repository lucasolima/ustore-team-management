import axios from "axios";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json({ count: 0 }, { status: 401 });
    }

    const response = await axios.get("http://localhost:8080/api/dashboard", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const dashboardStats = response.data;
    //console.log("Retorno: ", dashboardStats)


    return NextResponse.json({ stats: dashboardStats });
  } catch (error) {
    console.error("Erro ao buscar informações:", error);
    return NextResponse.json({ count: 0 }, { status: 500 });
  }
}
