// app/api/tasks/[id]/route.ts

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

// Mapeamento inverso: Frontend -> Spring API
const statusMapReverse: Record<string, string> = {
  "a-fazer": "TO_DO",
  "em-progresso": "IN_PROGRESS",
  "revisao": "REVIEW",
  "concluido": "DONE",
};

const priorityMapReverse: Record<string, string> = {
  "low": "LOW",
  "medium": "MEDIUM",
  "high": "HIGH",
  "urgent": "URGENT",
};

// GET tarefa por ID
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const taskId = params.id; // UUID string

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const response = await axios.get(`http://localhost:8080/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const task = response.data;

    // Formata a resposta para o formato do frontend
    const formattedTask = {
      id: task.id,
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
    };

    return NextResponse.json({ task: formattedTask });
  } catch (error) {
    console.error("Erro ao buscar tarefa:", error);
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });
    }
    return NextResponse.json({ error: "Erro ao buscar tarefa" }, { status: 500 });
  }
}

// PATCH (editar tarefa)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const taskId = params.id; // UUID string

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updates = await req.json();

    // Converte os dados do frontend para o formato da API Spring
    const taskData: any = {};
    
    if (updates.title !== undefined) taskData.title = updates.title;
    if (updates.description !== undefined) taskData.description = updates.description;
    if (updates.status !== undefined) taskData.status = statusMapReverse[updates.status] || updates.status;
    if (updates.priority !== undefined) taskData.priority = priorityMapReverse[updates.priority] || updates.priority;
    if (updates.assigneeId !== undefined) taskData.assigneeId = updates.assigneeId;
    if (updates.dueDate !== undefined) taskData.dueDate = updates.dueDate;
    if (updates.project !== undefined) taskData.project = updates.project;
    if (updates.tags !== undefined) taskData.tags = Array.isArray(updates.tags) ? updates.tags : [];

    const response = await axios.put(`http://localhost:8080/tasks/${taskId}`, taskData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
    });

    const updatedTask = response.data;

    // Formata a resposta para o formato do frontend
    const formattedTask = {
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description || "",
      status: statusMap[updatedTask.status] || "a-fazer",
      priority: priorityMap[updatedTask.priority] || "medium",
      assigneeId: updatedTask.assignee?.id,
      assigneeName: updatedTask.assignee?.name || "Não atribuído",
      assigneeDepartment: updatedTask.assignee?.department || "",
      createdById: updatedTask.createdBy?.id,
      createdByName: updatedTask.createdBy?.name || "Desconhecido",
      dueDate: updatedTask.dueDate,
      createdAt: updatedTask.createdAt,
      updatedAt: updatedTask.updatedAt,
      project: updatedTask.project || "",
      tags: Array.isArray(updatedTask.tags) ? updatedTask.tags : [],
    };

    return NextResponse.json({ task: formattedTask });
  } catch (error) {
    console.error("Erro ao atualizar tarefa:", error);
    return NextResponse.json({ error: "Erro ao atualizar tarefa" }, { status: 500 });
  }
}

// DELETE (excluir tarefa)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "manager")) {
    return NextResponse.json({ error: "Permissões insuficientes" }, { status: 403 });
  }

  const taskId = params.id; // UUID string

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await axios.delete(`http://localhost:8080/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return NextResponse.json({ success: true, message: "Tarefa excluída com sucesso." });
  } catch (error) {
    console.error("Erro ao excluir tarefa:", error);
    return NextResponse.json({ error: "Falha ao excluir a tarefa." }, { status: 500 });
  }
}