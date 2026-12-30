from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from models.project import Status


class ProjectBase(BaseModel):
    title: str = Field(min_length=3, max_length=60, examples=['Rediseño Portal Web'])
    description: str = Field(min_length=3, max_length=300, examples=['Actualización visual y migración de módulos principales'])
    estimated_completion: date = Field(alias='estimatedCompletion', examples=['2027-02-15'])

    model_config = ConfigDict(
        extra='forbid',
        str_strip_whitespace=True,
        validate_by_name=True,
        validate_by_alias=True,
    )


class CreateProject(ProjectBase):
    @field_validator('estimated_completion')
    @classmethod
    def validate_future_date(cls, value: date) -> date:
        if value < date.today():
            raise ValueError('La fecha estimada no puede estar en el pasado')
        return value


class UpdateProject(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=60, examples=['Rediseño Portal Web v2'])
    description: str | None = Field(default=None, min_length=3, max_length=300, examples=['Descripción actualizada del proyecto'])
    estimated_completion: date | None = Field(default=None, alias='estimatedCompletion', examples=['2027-03-01'])

    model_config = ConfigDict(
        extra='forbid',
        str_strip_whitespace=True,
        validate_by_name=True,
        validate_by_alias=True,
    )

    @model_validator(mode='after')
    def validate_payload(self):
        if not self.model_fields_set:
            raise ValueError('Debes enviar al menos un campo para actualizar')
        if any(getattr(self, field) is None for field in self.model_fields_set):
            raise ValueError('Los campos enviados no pueden ser nulos')
        return self


class UpdateProjectStatus(BaseModel):
    status: Status = Field(examples=[Status.IN_PROGRESS])

    model_config = ConfigDict(extra='forbid')


class ProjectResponse(ProjectBase):
    id: int = Field(gt=0, examples=[4])
    status: Status = Field(examples=[Status.IN_PROGRESS])
    created_at: datetime = Field(alias='createdAt')
    total_tasks: int = Field(default=0, alias='totalTasks')
    completed_tasks: int = Field(default=0, alias='completedTasks')

    model_config = ConfigDict(
        from_attributes=True,
        extra='ignore',
        validate_by_name=True,
        validate_by_alias=True,
    )