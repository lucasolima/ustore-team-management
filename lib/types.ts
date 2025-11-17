export interface Task {
  id: string  // UUID do Spring API
  title: string
  description: string
  status: "a-fazer" | "em-progresso" | "revisao" | "concluido"
  priority: "low" | "medium" | "high" | "urgent"
  assigneeId?: number
  assigneeName: string
  assigneeDepartment?: string
  createdById?: number
  createdByName: string
  dueDate: string
  createdAt: string
  updatedAt: string
  project: string
  tags: string[]
}

export interface TeamMember {
  id: number
  name: string
  email?: string // Campo opcional, pois nem sempre é necessário
  role?: string // Campo opcional
}