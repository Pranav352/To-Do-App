from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid

router = APIRouter(
    prefix="/tasks",
    tags=["tasks"],
    responses={404: {"description": "Not found"}},
)

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = ""
    priority: Optional[str] = "medium"
    status: Optional[str] = "pending"
    dueDate: Optional[str] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    dueDate: Optional[str] = None

class Task(TaskBase):
    id: str
    createdAt: datetime
    completedAt: Optional[datetime] = None

# Mock database
tasks_db = []

@router.get("/", response_model=List[Task])
async def get_tasks():
    return tasks_db

@router.post("/", response_model=Task, status_code=status.HTTP_201_CREATED)
async def create_task(task_in: TaskCreate):
    new_task = Task(
        id=str(uuid.uuid4()),
        title=task_in.title,
        description=task_in.description,
        priority=task_in.priority,
        status=task_in.status or "pending",
        dueDate=task_in.dueDate,
        createdAt=datetime.now(),
        completedAt=datetime.now() if task_in.status == "completed" else None
    )
    tasks_db.append(new_task)
    return new_task

@router.patch("/{task_id}", response_model=Task)
async def update_task(task_id: str, task_update: TaskUpdate):
    for i, task in enumerate(tasks_db):
        if task.id == task_id:
            updated_data = task_update.dict(exclude_unset=True)
            
            # Update completedAt if status changed to completed
            if "status" in updated_data:
                if updated_data["status"] == "completed" and task.status != "completed":
                    updated_data["completedAt"] = datetime.now()
                elif updated_data["status"] == "pending":
                    updated_data["completedAt"] = None
            
            updated_task = task.copy(update=updated_data)
            tasks_db[i] = updated_task
            return updated_task
    raise HTTPException(status_code=404, detail="Task not found")

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: str):
    for i, task in enumerate(tasks_db):
        if task.id == task_id:
            tasks_db.pop(i)
            return
    raise HTTPException(status_code=404, detail="Task not found")
