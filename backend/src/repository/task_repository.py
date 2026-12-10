import calendar
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from dto.task_dto import CreateTask
from models.project import Status
from models.task import Task


class TaskRepository():
    def __init__(self, db: Session):
        self.db = db

    def find_by_id(self, id):
        stmt = select(Task).where(Task.id == id)
        return self.db.execute(stmt).scalar_one_or_none()
    
    def find_all_by_responsible(self, id_responsible: int):
        stmt = select(Task).where(Task.id_responsible == id_responsible).order_by(Task.estimated_delivery.asc())
        return self.db.execute(stmt).scalars().all()

    def activity(self, user_id: int, month: int, year: int):
        last_day = calendar.monthrange(year, month)[1]
        start_at = date(year, month, 1)
        end_at = date(year, month, last_day)

        delivery_day = Task.estimated_delivery.label("day")

        stmt = (
            select(
                delivery_day,
                Task.status,
                func.count(Task.id).label("total"),
            )
            .where(
                Task.id_responsible == user_id,
                Task.estimated_delivery.between(start_at, end_at),
            )
            .group_by(delivery_day, Task.status)
            .order_by(delivery_day.asc())
        )

        return self.db.execute(stmt).all()
    
    def create(self, request: CreateTask, responsible: int):
        task = Task(**request.model_dump(exclude={'email'}), id_responsible=responsible)
        self.db.add(task)
        self.db.commit()
        self.db.refresh(task)
        return task
    
    def changed_status(self, id: int, change: Status, user_id: int):
        task = self.find_by_id(id)

        if not task or task.id_responsible != user_id:
            return None

        task.status = change
        self.db.commit()
        self.db.refresh(task)
        return task
    
    def deleted(self, id: int, user_id: int):
        task = self.find_by_id(id)
        if not task or task.id_responsible != user_id:
            return False
        
        self.db.delete(task)
        self.db.commit()
        return True