from collections import defaultdict
from datetime import date

from models import Status
from models.task import Priority
from repository.projec_repository import ProjectRepository
from repository.task_repository import TaskRepository


class DashboardService:

    def __init__(self, task_repository: TaskRepository, 
                 project_repository: ProjectRepository):
        self.task_repository = task_repository
        self.project_repository = project_repository

    def _build_activity_by_day(self, activity_rows) -> list[dict]:
        grouped = defaultdict(
            lambda: {
                "date": None,
                Status.PENDING.value: 0,
                Status.IN_PROGRESS.value: 0,
                Status.COMPLETE.value: 0,
            }
        )

        for row in activity_rows:
            day_str = str(row.day)[:10]
            status_key = (
                row.status.value
                if hasattr(row.status, "value")
                else str(row.status)
            )

            grouped[day_str]["date"] = day_str
            grouped[day_str][status_key] = (
                grouped[day_str].get(status_key, 0) + row.total
            )

        return list(grouped.values())

    def get_home(self, user_id: int, month: int | None = None, year: int | None = None):
        today = date.today()
        target_month = month or today.month
        target_year = year or today.year

        activity_rows = self.task_repository.activity(user_id, target_month, target_year)
        activity = self._build_activity_by_day(activity_rows)

        project_active = self.project_repository.count_active(user_id)
        tasks = self.task_repository.find_all_by_responsible(user_id)

        kpis = defaultdict(int)
        upcoming_tasks = []
        count_high = 0

        for task in tasks:
            status = task.status

            if status == Status.COMPLETE and not (
                task.estimated_delivery.month == target_month
                and task.estimated_delivery.year == target_year):
                continue

            kpis[status] += 1

            if status == Status.PENDING and task.priority == Priority.HIGH:
                count_high += 1

            if (len(upcoming_tasks) < 3
                and status != Status.COMPLETE
                and task.estimated_delivery >= today):
                upcoming_tasks.append({
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "priority": task.priority,
                    "estimated_delivery": task.estimated_delivery,
                })

        return {
            "project_active": project_active,
            "kpis": dict(kpis),
            "upcoming_tasks": upcoming_tasks,
            "count_high": count_high,
            "activity": activity,
        }