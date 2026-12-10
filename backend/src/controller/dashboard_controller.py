from fastapi import APIRouter
from config.dependecies import dashboard_service
from config.filter import required_user


dashboard_controller = APIRouter(prefix='/dashboard', tags=['Dashboard Controller'])

@dashboard_controller.get("/home")
def get_dashboard_home(
    user: required_user, 
    service: dashboard_service):
    
    return service.get_home(user.id)