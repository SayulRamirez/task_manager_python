from sqlalchemy import func, select
from sqlalchemy.orm import Session

from dto.project_dto import CreateProject
from models.project import Project, Status


class ProjectRepository:

    def __init__(self, db: Session):
        self.db = db

    def find_by_id(self, id: int, user_id: int):
        stmt = select(Project).where(Project.id == id, Project.user_id == user_id)
        return self.db.execute(stmt).scalar_one_or_none()

    def count_active(self, user_id: int):
        stmt = select(func.count(Project.id)).where(
            Project.user_id == user_id,
            Project.status == Status.IN_PROGRESS)
        return self.db.execute(stmt).scalar_one_or_none() or 0

    def get_all(self, id_leader: int):
        stmt = select(Project).where(Project.user_id == id_leader)
        return self.db.execute(stmt).scalars().all()

    def save(self, user_id: int, request: CreateProject) -> Project:
        project = Project(user_id=user_id, **request.model_dump())
        self.db.add(project)
        self.db.commit()
        self.db.refresh(project)
        return project

    def update(self, project: Project, updates: dict) -> Project:
        for field, value in updates.items():
            setattr(project, field, value)
        self.db.commit()
        self.db.refresh(project)
        return project

    def changed_status(self, id: int, status: Status, user_id: int):
        project = self.find_by_id(id, user_id)

        if project:
            project.status = status
            self.db.commit()
            self.db.refresh(project)
            return project
        return None

    def deleted(self, id: int, user_id: int):
        project = self.find_by_id(id, user_id)
        if not project:
            return False
        self.db.delete(project)
        self.db.commit()
        return True