// Mentoria/app/api/tasks/route.ts

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/api/getCurrentUser";
import { cookies } from "next/headers";
import axios from "axios";

// Mapeamento de status: Spring API -> Frontend
const statusMap: Record<string, "a-fazer" | "em-progresso" | "revisao" | "concluido"> = {
  "TO_DO": "a-fazer",
  "IN_PROGRESS": "em-progresso",
  "REVIEW": "revisao",
  "DONE": "concluido",
};

// Mapeamento de prioridades: Spring API -> Frontend
const priorityMap: Record<string, "low" | "medium" | "high" | "urgent"> = {
  "LOW": "low",
  "MEDIUM": "medium",
  "HIGH": "high",
  "URGENT": "urgent",
};

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const response = await axios.get("http://localhost:8080/tasks", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const rawTasks = response.data.content;

    // Formata os dados para corresponder à interface `Task` que o frontend espera
    let tasks = rawTasks.map((task: any) => ({
      id: task.id, // UUID string vindo do Spring
      title: task.title,
      description: task.description || "",
      status: statusMap[task.status] || "a-fazer",
      priority: priorityMap[task.priority] || "medium",
      assigneeId: task.assignee?.id,
      assigneeName: task.assignee?.name || "Não atribuído",
      assigneeDepartment: task.assignee?.department || "",
      createdById: task.createdBy?.id,
      createdByName: task.createdBy?.name || "Desconhecido",
      dueDate: task.dueDate,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      project: task.project || "",
      tags: Array.isArray(task.tags) ? task.tags : [],
    }));

    // Aplica o filtro de permissão como antes
    if (user.role === "MEMBER") {
      tasks = tasks.filter((task: any) => task.assigneeId === user.id || task.createdById === user.id);
    }

    console.log(tasks)
    return NextResponse.json({ tasks });

  } catch (error) {
    console.error("Falha ao buscar tarefas:", error);
    return NextResponse.json({ error: "Não foi possível buscar as tarefas." }, { status: 500 });
  }
}

// export async function POST(request: NextRequest) {
//   const user = await getCurrentUser();

//   if (!user) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   try {
//     const body = await request.json();

//     // Converte o array de tags em uma string CSV para salvar no banco
//     const tagsCSV = Array.isArray(body.tags) ? body.tags.join(',') : null;

//     const newTask = await prisma.task.create({
//       data: {
//         title: body.title,
//         description: body.description || "",
//         status: "a-fazer",
//         priority: body.priority,
//         assigneeId: body.assigneeId,
//         createdById: user.id, // Usa o ID do usuário logado
//         dueDate: new Date(body.dueDate),
//         project: body.project || "",
//         tags: tagsCSV,
//       },
//     });

//     return NextResponse.json({ task: newTask }, { status: 201 });
//   } catch (error) {
//     console.error("Falha ao criar tarefa:", error);
//     return NextResponse.json({ error: "Dados inválidos para criar a tarefa." }, { status: 400 });
//   }
// }
