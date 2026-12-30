from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Path
from starlette import status

from config.dependecies import get_project_service
from config.filter import required_user
from dto.project_dto import CreateProject, ProjectResponse, UpdateProject, UpdateProjectStatus
from service.project_service import ProjectService

project_controller = APIRouter(prefix='/project', tags=['Project Controller'])

@project_controller.post(path='', response_model=ProjectResponse, status_code=status.HTTP_201_CREATED, summary='Create new project')
def create(user: required_user, request: CreateProject, service: ProjectService = Depends(get_project_service)):
    return service.create_project(user.id, request)

@project_controller.get(path='/{id}', response_model=ProjectResponse, status_code=status.HTTP_200_OK, summary='Get project by id')
def get_project_by_id(user: required_user, id: int = Path(gt=0), service: ProjectService = Depends(get_project_service)):
    response = service.get_project_by_id(id, user.id)
    if not response:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Project not found')
    return response

@project_controller.get(path='', response_model=list[ProjectResponse], status_code=status.HTTP_200_OK, summary='Get all projects by id leader')
def get_all_by_leader(user: required_user, service: ProjectService = Depends(get_project_service)):
    return service.get_all_by_leader(user.id)

@project_controller.patch(path='/{id}', response_model=ProjectResponse, status_code=status.HTTP_200_OK, summary='Update project details')
def update_project(user: required_user, request: UpdateProject, id: int = Path(gt=0), service: ProjectService = Depends(get_project_service)):
    response = service.update_project(id, request, user.id)
    if not response:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Project not found',
        )
    return response

@project_controller.patch(path='/{id}/status', response_model=ProjectResponse, status_code=status.HTTP_200_OK, summary='Change project status')
def change_status(user: required_user, request: UpdateProjectStatus, id: int = Path(gt=0), service: ProjectService = Depends(get_project_service)):
    response = service.changed_status(id, request.status, user.id)
    if not response:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail='Project not found',
        )
    return response

@project_controller.delete(path='/{id}', status_code=status.HTTP_204_NO_CONTENT, summary='Delete project')
def deleted(user: required_user, id: int = Path(gt=0), service: ProjectService = Depends(get_project_service)):
    if not service.deleted(id, user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Project not found')