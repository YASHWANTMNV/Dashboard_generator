from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class UserBase(BaseModel):
    email: str
    full_name: str


class UserCreate(UserBase):
    password: str


class UserOut(UserBase):
    id: int
    is_two_factor_enabled: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str | None = None
    token_type: str | None = None
    two_factor_required: bool = False
    otp_required: bool = False
    otp: str | None = None # For dev purposes, we return the OTP here
    email: str | None = None


class TFAVerify(BaseModel):
    email: str
    code: str


class TFASetup(BaseModel):
    secret: str
    qr_code: str # Base64 encoded image


class TokenData(BaseModel):
    email: str | None = None


class DatasetBase(BaseModel):
    file_name: str
    row_count: int
    column_count: int


class DatasetCreate(DatasetBase):
    pass


class DatasetRead(DatasetBase):
    id: int
    upload_time: datetime

    class Config:
        from_attributes = True


class DashboardResultBase(BaseModel):
    kpi_json: dict[str, Any]
    chart_json: dict[str, Any]
    report_json: dict[str, Any] | None = None
    insights: str


class DashboardResultCreate(DashboardResultBase):
    dataset_id: int


class DashboardResultRead(DashboardResultBase):
    id: int
    dataset_id: int

    class Config:
        from_attributes = True


class DashboardResponse(BaseModel):
    dataset_id: int = Field(..., description="Identifier for the uploaded dataset")
    row_count: int
    column_count: int
    file_size_bytes: int
    kpis: dict[str, Any]
    charts: dict[str, Any]
    report: dict[str, Any] | None = None
    insights: str

