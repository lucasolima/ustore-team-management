// app/api/dashboard/stats/route.ts

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    // 1. Total de Membros
    const totalMembers = 0
    // 2. Tarefas Ativas (não concluídas)
    const activeTasks = 0

    // 3. Tarefas em Revisão
    const pendingReviews = 0

    // 4. Taxa de Conclusão (Performance da Equipe)
    const totalTasks = 0
    const completedTasks = 0
    const completionRate = 0

    const stats = {
      totalMembers,
      activeTasks,
      pendingReviews,
      completionRate,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("[DASHBOARD_STATS_ERROR]", error);
    return NextResponse.json({ error: "Falha ao buscar estatísticas do dashboard." }, { status: 500 });
  }
}