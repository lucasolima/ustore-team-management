
// app/api/members-count/route.ts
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

    const response = await axios.get("http://localhost:8080/member/search", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const membersCount = response.data.content.length;

    return NextResponse.json({ count: membersCount });
  } catch (error) {
    console.error("Erro ao buscar membros:", error);
    return NextResponse.json({ count: 0 }, { status: 500 });
  }
}
