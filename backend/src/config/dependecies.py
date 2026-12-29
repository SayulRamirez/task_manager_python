from typing import Annotated

from fastapi import Depends

from sqlalchemy.orm import Session

from config.db.database import get_db
from repository.projec_repository import ProjectRepository
from repository.task_repository import TaskRepository
from repository.user_repository import UserRepository
from service.auth_service import AuthService
from service.dashboard_service import DashboardService
from service.project_service import ProjectService
from service.task_service import TaskService
from service.user_service import UserService


def get_user_repository(db: Session = Depends(get_db)) -> UserRepository:
    return UserRepository(db)

def get_user_service(repository: UserRepository = Depends(get_user_repository)) -> UserService:
    return UserService(repository)

def get_auth_service(repository: UserRepository = Depends(get_user_repository)) -> AuthService:
    return AuthService(repository)


def get_project_repository(db: Session = Depends(get_db)) -> ProjectRepository:
    return ProjectRepository(db)

def get_project_service(project_repository: ProjectRepository = Depends(get_project_repository),
                        user_repository: UserRepository = Depends(get_user_repository)) -> ProjectService:
    return ProjectService(project_repository, user_repository)

def get_task_repository(db: Session = Depends(get_db)) -> TaskRepository:
    return TaskRepository(db)

def get_task_service(task_repository: TaskRepository = Depends(get_task_repository),
                        project_repository: ProjectRepository = Depends(get_project_repository),
                        user_repository: UserRepository = Depends(get_user_repository)) -> TaskService:
    return TaskService(task_repository, project_repository, user_repository)


def get_dashboard_service(task_repository: TaskRepository = Depends(get_task_repository),
                          project_repository: ProjectRepository = Depends(get_project_repository)) -> DashboardService:
    return DashboardService(task_repository, project_repository)
dashboard_service = Annotated[DashboardService, Depends(get_dashboard_service)]