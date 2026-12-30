import enum
from datetime import date, datetime

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from config.db.base import Base
from utils.dates import now_mx

class Status(str, enum.Enum):
    PENDING = 'Pendiente'
    IN_PROGRESS = 'En progreso'
    COMPLETE = 'Completa'


class Project(Base):
    __tablename__ = 'projects'

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(60))
    description: Mapped[str] = mapped_column(String(300))
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'), index=True)
    status: Mapped[Status] = mapped_column(default=Status.PENDING)
    estimated_completion: Mapped[date] = mapped_column(default=date.today)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_mx)

    owner: Mapped['User'] = relationship(back_populates='projects_owners')
    tasks_project: Mapped[list['Task']] = relationship(
        back_populates='project',
        cascade='all, delete-orphan',
    )