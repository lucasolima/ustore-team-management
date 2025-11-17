// Mentoria/app/api/tasks/route.ts

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/api/getCurrentUser";
import { cookies } from "next/headers";
import axios from "axios";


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

    console.log(rawTasks);

    // Formata os dados para corresponder à interface `Task` que o frontend espera
    let tasks = rawTasks.map(task => ({
      ...task,
      dueDate: task.dueDate, // Formata a data
      assigneeName: task.assignee.name, // Adiciona o nome do responsável
      assigneeDepartment: task.assignee.department, // Adicionado
      createdByName: task.createdBy.name, // Adiciona o nome do criador
      tags: task.tags ? task.tags : [], // Converte a string de tags em um array
    }));

    // Aplica o filtro de permissão como antes
    if (user.role === "member") {
      tasks = tasks.filter((task) => task.assigneeId === user.id || task.createdById === user.id);
    }

    return NextResponse.json({ tasks });

  } catch (error) {
    console.error("Falha ao buscar tarefas:", error);
    return NextResponse.json({ error: "Não foi possível buscar as tarefas." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();

    // Converte o array de tags em uma string CSV para salvar no banco
    const tagsCSV = Array.isArray(body.tags) ? body.tags.join(',') : null;

    const newTask = await prisma.task.create({
      data: {
        title: body.title,
        description: body.description || "",
        status: "a-fazer",
        priority: body.priority,
        assigneeId: body.assigneeId,
        createdById: user.id, // Usa o ID do usuário logado
        dueDate: new Date(body.dueDate),
        project: body.project || "",
        tags: tagsCSV,
      },
    });

    return NextResponse.json({ task: newTask }, { status: 201 });
  } catch (error) {
    console.error("Falha ao criar tarefa:", error);
    return NextResponse.json({ error: "Dados inválidos para criar a tarefa." }, { status: 400 });
  }
}
