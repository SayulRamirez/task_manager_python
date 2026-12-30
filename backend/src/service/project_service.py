from fastapi import HTTPException
from starlette import status

from dto.project_dto import CreateProject, UpdateProject
from models.project import Project, Status
from repository.projec_repository import ProjectRepository
from repository.user_repository import UserRepository
from utils.dates import today_mx


class ProjectService:

    def __init__(self, project_repository: ProjectRepository, user_repository: UserRepository):
        self.project_repository = project_repository
        self.user_repository = user_repository

    def create_project(self, user_id: int, request: CreateProject):
        return self.project_repository.save(user_id, request)

    def get_project_by_id(self, id: int, user_id: int):
        return self.project_repository.find_by_id(id, user_id)

    def get_all_by_leader(self, id_leader: int):
        return self.project_repository.get_all(id_leader)

    def changed_status(self, id, status: Status, user_id: int):
        return self.project_repository.changed_status(id, status, user_id)

    def deleted(self, id, user_id: int):
        return self.project_repository.deleted(id, user_id)

    def update_project(self, project_id: int, request: UpdateProject, user_id: int) -> Project | None:
        project = self.project_repository.find_by_id(project_id, user_id)

        if not project:
            return None

        updates = request.model_dump(exclude_unset=True)
        new_date = updates.get('estimated_completion')

        if new_date and new_date != project.estimated_completion and new_date < today_mx():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail='La fecha estimada no puede estar en el pasado')

        return self.project_repository.update(project, updates)