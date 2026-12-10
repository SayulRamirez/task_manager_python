from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from models import Role


class UserBase(BaseModel):
    first_name: str = Field(alias='firstName', min_length=1, max_length=20, examples=['Juan'])
    last_name: str = Field(alias='lastName', min_length=1, max_length=20, examples=['Perez'])
    maternal_surname: Optional[str] = Field(alias='maternalSurname', examples=['Hernadez'])
    phone_number: str = Field(alias='phoneNumber', min_length=10, max_length=15, examples=['37495849265'])

    model_config = ConfigDict(
        extra='forbid',
        str_strip_whitespace=True,
        validate_by_name=True,
        validate_by_alias=True,
    )

class UserCredential(BaseModel):
    email: EmailStr = Field(examples=['juan.perez@dominio.com'])
    model_config = ConfigDict(
        extra='forbid',
        str_strip_whitespace=True,
        validate_by_name=True,
        validate_by_alias=True,
    )

class RegisterUser(UserBase, UserCredential):
    password: str = Field(min_length=8, max_length=64, examples=['securet1234'])

class User(UserBase):
    id: int = Field(gt=0, examples=[4])

class UserResponse(User, UserCredential):
    pass

class ChekSesion(UserCredential):
    first_name: str = Field(alias='firstName', min_length=1, max_length=20, examples=['Juan'])
    last_name: str = Field(alias='lastName', min_length=1, max_length=20, examples=['Perez'])
    role: Role  

class UpdateUser(BaseModel):
    first_name: Optional[str] = Field(default=None, alias='firstName', min_length=1, max_length=20, examples=['Juan'])
    last_name: Optional[str] = Field(default=None, alias='lastName', min_length=1, max_length=20, examples=['Perez'])
    maternal_surname: Optional[str] = Field(default=None, alias='maternalSurname', min_length=1, max_length=20, examples=['Hernadez'])
    phone_number: Optional[str] = Field(default=None, alias='phoneNumber', min_length=10, max_length=15, examples=['37495849265'])